"""SYNTHETIC TEST FIXTURE - for testing pipeline code paths ONLY.
These numbers are random and must never be used in the deck, report or workstation."""
import numpy as np, pandas as pd, sys
rng=np.random.default_rng(0); rows=[]
for city,scale in [("Delhi",2.2),("Bengaluru",0.8),("Mumbai",1.1),("Chennai",0.9),("Patna",1.5)]:
    for d in pd.date_range("2015-01-01","2020-07-01"):
        season=1+0.6*np.cos((d.month-1)/12*2*np.pi)
        pm25=max(1,rng.gamma(4,12)*scale*season); pm10=pm25*rng.uniform(1.4,2.4)
        r={"City":city,"Date":d.strftime("%Y-%m-%d"),"PM2.5":pm25,"PM10":pm10,"NO":rng.gamma(2,8),"NO2":rng.gamma(3,10)*scale,
           "NOx":rng.gamma(3,12),"NH3":rng.gamma(3,8),"CO":rng.gamma(2,0.6)*scale,"SO2":rng.gamma(3,4),"O3":rng.gamma(4,9),
           "Benzene":rng.gamma(2,1.5),"Toluene":rng.gamma(2,4),"Xylene":rng.gamma(2,1)}
        for k in list(r)[2:]:
            if rng.random()<0.12: r[k]=np.nan
        aqi=max(pm25*2.1, pm10*0.95)+rng.normal(0,10)
        r["AQI"]=np.nan if rng.random()<0.15 else round(max(aqi,10))
        r["AQI_Bucket"]=None
        rows.append(r)
pd.DataFrame(rows).to_csv(sys.argv[1],index=False)
