---
title: Green Homes in San Francisco
date: 2026-12-11
summary: >-
  Looking at growth of solar and heat pump adoption in San Francisco over
  time, based on historical permit data from the SF Open Data Portal.
github: https://github.com/digheal/green-listings-map
tags:
  - Python
  - Leaflet
  - DataSF permits
trend:
  - 6
  - 15
  - 12
  - 13
  - 10
  - 22
  - 34
  - 79
  - 157
  - 310
  - 297
map: /maps/sf-green-homes/
draft: false
---
Every dot on the map is a home that pulled a permit for solar or a heat pump.
Hit Play and watch the years fill in.

## What stood out

Solar is everywhere. Close to 15,000 homes have a permit, and they fill in the Sunset, the Richmond and most of the south side, which is where the single family houses are. The pace hasn't changed much in ten years. It's usually somewhere between 600 and 1,000 a year.

Heat pumps are a different story. In 2015 the city logged 6 heat pump permits. In 2024 it logged 310. That's still small next to solar, but the curve is steep, and you can see it if you play the map from 2020 on. This should start increasing with the Air District rules around Zero NOx equipment rolling in starting 2028.

A few heat pump dots still sit downtown, though. I wouldn't read too much into those: electrical permits don't list building type, so any electrical permit without a matching building record at that address could still be a large apartment or office building rather than a house.

## The data behind it

Two DataSF datasets did the work, building permits and electrical permits. I searched both for "solar" and "heat pump." My first try used only building permits, and that turned out to be a mistake, because almost all solar gets filed as electrical work. The building data alone would have missed nearly 9 in 10 solar jobs.

A short Python script cleans it up. It keeps permits that were issued or finished, drops shops and offices (along with electrical permits at addresses the building data identifies as non-residential), and counts a home once if one job has both kinds of permit. The map itself is Leaflet.

## What it can't tell you

A permit means the work was approved. It doesn't prove the panels are still on the roof, and plenty of people skip permits entirely. SF is also moving solar permits to a new system on December 16, 2026, so I'll need a new source to keep this current.