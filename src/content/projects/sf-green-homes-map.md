---
title: "Green homes in San Francisco"
date: 2026-12-11
summary: "I mapped every solar and heat pump permit SF has issued for homes. Solar has been steady for a decade. Heat pumps are the ones taking off."
github: "https://github.com/digheal/green-listings-map"
tags: ["Python", "Leaflet", "DataSF permits"]
trend: [14, 20, 23, 20, 16, 25, 42, 83, 161, 320, 303]
---

I spend my days around green homes, so I wanted to see where they actually are. San Francisco publishes its permits, which turned out to be a good place to start.

Every dot below is a home that pulled a permit for solar or a heat pump. Hit Play and watch the years fill in.

<iframe src="/maps/sf-green-homes/" title="Map of San Francisco homes with solar or heat pump permits" style="width:100%;height:600px;border:1px solid var(--line);border-radius:14px;" loading="lazy"></iframe>

[Open the map full screen](/maps/sf-green-homes/)

## What stood out

Solar is everywhere. Close to 15,000 homes have a permit, and they fill in the Sunset, the Richmond and most of the south side, which is where the single family houses are. The pace hasn't changed much in ten years. It's usually somewhere between 600 and 1,000 a year.

Heat pumps are a different story. In 2015 the city logged 14 heat pump permits. In 2024 it logged 320. That's still small next to solar, but the curve is steep, and you can see it if you play the map from 2020 on.

A lot of the heat pump dots sit downtown, though. I wouldn't read too much into that. The electrical permits don't say what kind of building the work was in, so some of those are probably big apartment or office buildings and not houses.

## How I built it

Two DataSF datasets did the work, building permits and electrical permits. I searched both for "solar" and "heat pump." My first try used only building permits, and that turned out to be a mistake, because almost all solar gets filed as electrical work. The building data alone would have missed nearly 9 in 10 solar jobs.

A short Python script cleans it up. It keeps permits that were issued or finished, drops shops and offices when the data says what the building is, and counts a home once if one job has both kinds of permit. The map itself is Leaflet.

## What it can't tell you

A permit means the work was approved. It doesn't prove the panels are still on the roof, and plenty of people skip permits entirely. SF also moved solar permits to a new system on December 16, 2026, so I'll need a new source to keep this current.
