---
title: Why the Heritage Map stores its photos on IPFS
date: 2026-12-07
summary: Storing and hosting 3D heritage data is one of the sector's biggest unsolved problems. My proposal: keep the source photos, and make storing them distributed, with IPFS for the files and git for the record.
tags: Heritage Map · IPFS · photogrammetry
draft: true
---

Inspired by Donatien Roche's heritage map of France, I built the same thing for the UK: the [Heritage Map](https://heritage-map.theklonefactory.com). It covers every listed site across the four nations, almost 500,000 of them, from Historic England, Historic Environment Scotland, Cadw and Northern Ireland's Department for Communities.

I've also started adding my own 3D scans. It's a modest collection so far, about 40 sites, and I hope it grows.

The map is the visible part. The bigger idea is a platform for **crowdsourced photogrammetry**: anyone can add photos of a heritage site, and together those photos build up its 3D record over time. This post is about the least glamorous part of that idea, and the one I think matters most: where the photos live.

> TODO(Pierre): link Donatien Roche's map (and check it covers France, as written here).

## The problem: nobody wants to pay for storage

Thomas Flynn recently published the final report of H3DAR, a review of how 3D heritage data is archived. One of its findings is that storing and hosting 3D heritage data is one of the sector's biggest pain points: **69% of organisations have no budget for archival storage**, and most depend on a single commercial platform they don't control.

> TODO(Pierre): put in the real link to the H3DAR report.

That second point worries me as much as the first. If your archive is one company's product, the archive lasts as long as the company's interest in that product. Platforms get sold, change their pricing, or shut down, and the files go with them.

## The idea: make it distributed

The technology to fix this already exists. It mostly needs putting together.

### Storage: IPFS

Think BitTorrent, or eMule for those who remember. [IPFS](https://ipfs.tech) stores files across many machines, and each file is addressed by a hash of its content (its CID), not by the server it sits on. Volunteers each host a subset of the files, and redundancy is built in: as long as one copy is pinned somewhere, the file can be fetched, and anyone fetching it can check that it's the right file from its CID alone.

Volunteers contribute storage and bandwidth, nothing else. Computing only comes in when someone decides to build a model.

Organisations that care about digital heritage, such as the National Lottery Heritage Fund or Wikimedia UK, could contribute by funding commercial servers or by running their own hardware. That gives the sector real **data sovereignty**: the UK's heritage records stay in the hands of the institutions that care for them, not on a platform that can be sold.

### Organisation: git

IPFS stores files, but it doesn't say which photo belongs to which site, who took it, or under what licence. For that I use git, which has the same philosophy: distributed and redundant.

Each heritage site is a folder named after its official list entry number:

```
<list entry id>/
  site.json            the site's identity
  contributions/       one JSON file per photo: its IPFS CID and metadata
```

Each contribution is one file and one commit: the photo's CID, who added it, when, and under what licence. Git provides the hash-linked history for free, concurrent contributions merge cleanly because they never touch the same file, and commits can be signed by their contributor. In the companion app I'm building, photos are signed on the phone with a key kept in the Android Keystore, so a contribution can be traced to the device that made it.

Together, IPFS and git form the data layer. Anyone can clone the repository, get the full list of photos for any site, and process them however they like: pick a subset of contributors, build a mesh, a Gaussian splat, or anything else. No single host, no single point of failure.

## Why the photos, not the models

The source photos are what matter most. Reconstruction tools improve every year, and keeping the originals means any site can be reprocessed as they get better. A 3D model is a snapshot of today's tools; the photos are the lasting record.

> TODO(Pierre): optional, a concrete example from your own scans of the same photos giving a much better result with newer tools.

Models can be stored alongside the photos too, since IPFS takes any file. But the photos are what we must never lose.

## Where it stands

> TODO(Pierre): update this section to match reality when you publish. As of early November 2026: the live map is a read-only demo; the git + IPFS layout exists as a prototype; the reference server for the app implements signed contributions and pins photos to IPFS (Kubo); uploads from the public site are not open yet.

I've started with listed buildings, but the same model could work for museum collections too.

If you have photos of a listed building, or want to help host the data, [get in touch](https://heritage-map.theklonefactory.com). I'd love to hear your thoughts.
