"""Rebuild the optional CI.STG historical motion excerpts. Requires obspy."""
import json
import numpy as np
from math import hypot
from datetime import datetime, timezone, timedelta
from zoneinfo import ZoneInfo
from pathlib import Path
from obspy import read, UTCDateTime
from scipy.signal import butter, sosfiltfilt, resample_poly
from fetch import CACHE, fetch

BASE=CACHE/'geophysics'
STATION='CI.STG'
DATA='https://service.scedc.caltech.edu/fdsnws/'
EVENTS={'ci14383980':'Chino Hills','ci15481673':'Brea / La Habra','ci38457511':'Ridgecrest'}
LENGTH=40
RATE=25
BASE.mkdir(parents=True,exist_ok=True)

def gains(time):
    cha=BASE/'channels.txt'
    fetch(cha,DATA+'station/1/query?net=CI&sta=STG&cha=HN?&level=channel&format=text')
    result={}
    for line in cha.read_text().splitlines():
        if line.startswith('#'):continue
        row=line.split('|')
        if not row[2] and UTCDateTime(row[15])<=time<UTCDateTime(row[16] or '2999-01-01'):
            assert row[13]=='M/S**2'
            result[row[3]]=float(row[11])
    return result

def process(event,title):
    meta=BASE/(event+'.json')
    fetch(meta,'https://earthquake.usgs.gov/earthquakes/feed/v1.0/detail/'+event+'.geojson')
    obj=json.loads(meta.read_text())
    props=obj['properties']
    time=UTCDateTime(props['time']/1000)
    t0=time.datetime.replace(microsecond=0)
    gain=gains(time)
    if event=='ci14383980':
        wave=BASE/'chino.ms'
        fetch(wave,'https://scedc-pds.s3.amazonaws.com/event_waveforms/2008/2008_211/14383980.ms')
    else:
        wave=BASE/(event+'.json.stg.mseed')
        fetch(wave,DATA+'dataselect/1/query?net=CI&sta=STG&cha=HN?&loc=--&start='+
              t0.isoformat()+'&end='+(t0+timedelta(seconds=165)).isoformat())
    traces=read(str(wave)).select(network='CI',station='STG',channel='HN?',location='')
    traces.trim(starttime=UTCDateTime(t0),endtime=UTCDateTime(t0)+164)
    assert len(traces)==3
    buf=[]
    for code in ['HNE','HNN','HNZ']:
        trace=traces.select(channel=code)[0]
        assert trace.stats.sampling_rate==100 and abs(trace.stats.starttime-UTCDateTime(t0))<.011
        vals=trace.data.astype(float)/gain[code]
        # Instrument sensitivities and zero-phase bandpass, not a full instrument correction.
        filt=butter(4,[.28,8],btype='bandpass',fs=100,output='sos')
        buf.append(resample_poly(sosfiltfilt(filt,vals),RATE,100))
    axis=np.array(buf)
    peak=float(np.max(np.abs(axis)))
    offset=max(0,int(np.abs(axis).max(axis=0).argmax()/RATE)-10)
    view=axis[:,offset*RATE:(offset+LENGTH)*RATE]
    assert view.shape==(3,LENGTH*RATE)
    local=time.datetime.replace(tzinfo=timezone.utc).astimezone(ZoneInfo('America/Los_Angeles'))
    lon,lat,depth=obj['geometry']['coordinates']
    row={'id':event,'label':title,'mag':round(props['mag'],1),'local':local.strftime('%Y-%m-%d %H:%M'),
         'start':(t0+timedelta(seconds=offset)).isoformat()+'Z','peak':round(peak,6),
         'epicentral':round(hypot((lon+117.84274)*92.76,(lat-33.64593)*111.1)),
         'rate':RATE,'samples':np.rint(view*1000/peak).astype(int).tolist()}
    print({k:v for k,v in row.items() if k!='samples'})
    return row

if __name__=='__main__':
    out=Path('src/content/waves.json')
    rows=[process(*item) for item in EVENTS.items()]
    out.write_text(json.dumps(rows,separators=(',',':'))+'\n')
