---
title: Green Homes in San Francisco
date: 2026-12-11
summary: >-
  Solar and heat pump adoption across San Francisco, mapped from public
  DataSF permit records. Hit Play to watch the years fill in.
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
image: /images/sf-green-homes-card.png
draft: false
---
Every dot is a San Francisco home that pulled a permit through late 2026. Solar panels and heat pumps (for heating, cooling and hot water) are two of the biggest ways a home can cut its emissions, and public permit logs show where those upgrades are actually landing. A few patterns jump right off the map.

## What stood out

Solar is everywhere. Close to 15,000 homes have a permit, filling in the Sunset, the Richmond and most of the south side where single-family houses sit, while rental-heavy and multifamily blocks stay noticeably sparser. The pace hasn't changed much in ten years. Usually 600 to 1,000 a year.

Heat pumps are a different story. In 2015 the city logged just 6 permits, then climbed to 310 in 2024 and 297 in 2025 (with 2026 still partway through). Next to solar, the numbers are still small. Drag the slider to 2020 and hit Play, though, and you can watch them take off as rebates and equipment improved. That curve should get even steeper once the Bay Area Air District's zero-NOx rules start phasing out new gas water heaters in 2028 and gas furnaces in 2029.

## The data behind it

Two datasets from DataSF (San Francisco's open data portal) did the work: building permits and electrical permits, searched for "solar" and "heat pump." My first try used only building permits. That was a mistake, because almost all solar gets filed as electrical work, and the building data alone would have missed nearly 9 in 10 solar jobs.

A short Python script cleans it up. It keeps permits that were issued or finished, drops shops and offices (along with electrical permits at addresses the building data tags as non-residential), and counts a home once if one job pulled both kinds of permit. The map itself is built with Leaflet.

## What it can't tell you

A permit just means the work was approved. It doesn't prove the panels are still on the roof, plenty of people skip permits entirely, and heat pump swaps filed only as plumbing or mechanical permits won't show up in these two files.

You'll also still see a few heat pump dots downtown. I wouldn't read too much into them. Because electrical permits don't list building type, any address that didn't also have a building permit in these exports could still be a big apartment or office building rather than a house.

SF is also moving solar permits to a new system on December 16, 2026, so I'll need a new source to keep this current. Next, I want to bring in renter and income data to see which neighborhoods are still getting left out. That's the part I'm most curious about.