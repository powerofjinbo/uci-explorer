"""Restartable local batches for the static campus lighting passes.

Set SKY_CACHE to a private directory on fast storage for repeated bakes.
A cache entry is tied to every input that changes its rays or their results.
"""

from hashlib import sha256
from pathlib import Path
import multiprocessing
import os

import numpy as np


def fingerprint(*inputs):
    h = sha256()
    for item in inputs:
        if isinstance(item, np.ndarray):
            h.update(str((item.shape, item.dtype)).encode())
            h.update(memoryview(np.ascontiguousarray(item)))
        else:
            h.update(str(item).encode())
    return h.hexdigest()


def sample_batch(job):
    i, bounds = job
    indices, values = sampler(bounds)
    return i, indices, values


def trace_batches(name, key, sample, work, image, jobs, log):
    global sampler
    sampler = sample
    if "fork" not in multiprocessing.get_all_start_methods():
        jobs = 1
    root = os.getenv("SKY_CACHE")
    pending = np.ones(len(work), "u1")
    if root:
        path = Path(root) / name / fingerprint(key, image.shape, work)
        path.mkdir(exist_ok=True, parents=True)
        values, todo = path / "light.u8", path / "work.u8"
        if not values.exists() or not todo.exists():
            image.tofile(values)
            pending.tofile(todo)
        image = np.memmap(values, "u1", "r+", shape=image.shape)
        pending = np.memmap(todo, "u1", "r+", shape=pending.shape)
    items = [(i, bounds) for i, bounds in enumerate(work) if pending[i]]
    log(name, len(items), "remaining of", len(work), "batches on", jobs, "workers")

    def collect(data):
        for n, (i, indices, values) in enumerate(data):
            image.reshape((-1,) + image.shape[2:])[indices] = values
            pending[i] = 0
            if n % 135 == 0:
                log(name, "batch", n + 1, "of", len(items))
        if root:
            image.flush()
            pending.flush()

    if not items:
        return image
    if jobs == 1:
        collect(map(sample_batch, items))
    else:
        with multiprocessing.get_context("fork").Pool(jobs) as pool:
            collect(pool.imap_unordered(sample_batch, items, chunksize=3))
    return image
