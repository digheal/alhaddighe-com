---
title: "Green homes in San Francisco"
date: 2026-12-11
summary: "Where SF homes are adding solar and heat pumps, mapped from city permits. Heat pump permits grew about 20 times from 2015 to 2024."
github: "https://github.com/digheal/green-listings-map"
tags: ["Python", "Leaflet", "DataSF permits"]
trend: [14, 20, 23, 20, 16, 25, 42, 83, 161, 320, 303]
---

Each dot is a San Francisco home with an issued or completed permit for solar panels or a heat pump. Press Play to watch them appear year by year, or tick a box to show one kind at a time.

<iframe src="/maps/sf-green-homes/" title="Map of San Francisco homes with solar or heat pump permits" style="width:100%;height:600px;border:1px solid var(--line);border-radius:14px;" loading="lazy"></iframe>

[Open the map full screen](/maps/sf-green-homes/)

## What I found

- **14,793 homes have solar permits and 1,428 have heat pump permits.** Solar is spread across the west and south side, where most homes are single family.
- **Heat pumps are taking off.** The city logged 14 heat pump permits in 2015 and 320 in 2024. Solar stayed steady at roughly 600 to 1,000 a year.
- **Heat pumps cluster downtown.** Some of those are large apartment and office buildings, because the electrical permit data does not say what kind of building it is.

## The data

I used two public DataSF datasets, building permits and electrical permits, and searched each one's description for "solar" and "heat pump". Most solar work is filed as an electrical permit, so the building data alone misses nearly 9 in 10 solar permits. A short Python script keeps issued and completed permits, drops shops and offices where the data says so, and counts a home once when one job has both kinds of permit.

## Limits

A permit shows the work was approved, not that the equipment is still there. Some homes added solar or a heat pump without a permit. San Francisco moved solar permits to a new system on December 16, 2026, so later permits will need a new data source.
