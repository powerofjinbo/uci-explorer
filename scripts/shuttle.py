"""Prepare the in-game campus shuttle from the same OSM street extract.

The 11-stop sequence follows the geography of the M Line. There is no
schedule, service state, live location or real routing in the simulation.
"""
from collections import defaultdict
from heapq import heappop, heappush
from math import dist

# University Center South, Puerta del Sol South (estimated), East Campus,
# Adobe Circle, Palo Verde, Engineering, Physical Sciences, Bison, Academy,
# Bren Events Center, Humanities. Numbers in the source refer to OSM nodes.
LOOP = [
    11885665101, 137, 11885733935, 11885733936, 11885733937, 11885733938,
    11885733939, 11885741476, 11885741477, 11885741478, 11885741479
]
ROAD_NAMES = {
    'Campus Drive', 'California Avenue', 'Anteater Drive',
    'East Peltason Drive', 'West Peltason Drive'
}
ROAD_TYPES = {
    'primary', 'secondary', 'tertiary', 'trunk', 'residential',
    'primary_link', 'secondary_link', 'tertiary_link', 'trunk_link',
    'unclassified', 'busway'
}


def shortest(graph, start, finish):
    queue = [(0, start)]
    costs = {start: 0}
    previous = {}
    while queue:
        cost, q = heappop(queue)
        if cost > costs[q]:
            continue
        if q == finish:
            path = [finish]
            while path[-1] != start:
                path.append(previous[path[-1]])
            return path[::-1]
        for dest, weight in graph[q].items():
            length = cost + weight
            if length < costs.get(dest, float('inf')):
                previous[dest] = q
                costs[dest] = length
                heappush(queue, (length, dest))
    raise ValueError(f'No street path for {start} -> {finish}')


def shuttle(nodes, ways, position):
    stops = {137: (937, -256)}
    for nid, node in nodes.items():
        tags = node.get('tags', {})
        if tags.get('network') != 'Anteater Express' or tags.get('highway') != 'bus_stop':
            continue
        x, z = position(node)
        if -1100 < x < 1650 and -1000 < z < 900 and tags.get('name'):
            stops[nid] = (x, z)

    graph = defaultdict(dict)
    for way in ways.values():
        tags = way.get('tags', {})
        if tags.get('highway') not in ROAD_TYPES or tags.get('name') not in ROAD_NAMES:
            continue
        direction = tags.get('oneway')
        for a, b in zip(way['nodes'], way['nodes'][1:]):
            if a not in nodes or b not in nodes:
                continue
            u, v = position(nodes[a]), position(nodes[b])
            length = dist(u, v)
            if length < .01:
                continue
            if direction != '-1':
                graph[u][v] = length
            if direction != 'yes':
                graph[v][u] = length

    def closest(point):
        best, vertex = float('inf'), None
        for a, edges in graph.items():
            for b, length in edges.items():
                x, z = a
                dx, dz = b[0] - x, b[1] - z
                t = min(1, max(0, ((point[0]-x)*dx + (point[1]-z)*dz) / length**2))
                gap = dist(point, (x + t*dx, z + t*dz))
                if gap < best:
                    best = gap
                    vertex = a if t < .5 else b
        return vertex

    anchors = [closest(stops[i]) for i in LOOP]
    path = []
    for u, v in zip(anchors, anchors[1:]+anchors[:1]):
        path.extend(shortest(graph, u, v)[:-1])
    path.append(path[0])
    return {
        'stops': [[i, *p] for i, p in sorted(stops.items())],
        'loop': LOOP, 'path': [v for p in path for v in p]
    }
