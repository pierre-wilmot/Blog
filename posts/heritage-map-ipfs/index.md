---
title: Building a decentralised record of UK cultural heritage
date: 2026-12-30
summary: The technology behind the UK Heritage Map, and where I'd like to take it: a crowdsourced, openly governed photographic record of UK heritage, stored on IPFS and tracked with git.
tags: Heritage Map · IPFS · photogrammetry
image: heritage-map.jpg
thumb: heritage-map-square.jpg
draft: false
---

This is my first post on this blog, and I thought I'd start with a project I've been working on since November 2026: the [UK Heritage Map](https://heritage-map.theklonefactory.com).

<figure>
<video src="heritage-map.mp4" poster="heritage-map-poster.jpg" width="1280" height="720" autoplay muted loop playsinline controls aria-label="The map zooms from the whole UK to Leigh Library in Leigh-on-Sea, then a 3D point cloud of the building turns to match one of the photographs it was made from"></video>
<figcaption>From half a million listed sites to one of them: Leigh Library, its point cloud, and one of the photos it was built from. Heritage data © Historic England, HES, Cadw, DfC (OGL). Map © OpenFreeMap, OpenMapTiles, OpenStreetMap contributors.</figcaption>
</figure>

Initially, it was a fairly straightforward project: take Donatien Roche's [Carto Monuments](https://carto-monuments.fr/) and apply the same idea to the UK.

The next obvious step was to use the map as a way to organise my own photogrammetry scans.

I've been experimenting with photogrammetry since 2024, starting with a LEGO set in RealityCapture. Since then, I've made a habit of taking my camera everywhere, snapping a few angles of every interesting facade, monument or statue I come across.

The map itself attracted a fair bit of attention when I shared it on LinkedIn, but what I'd really like to talk about in this post is the technology behind it, and where I'd like to take it.

## The idea: a continuously growing photographic record

The long-term goal is to build a **crowdsourced, continuously updated photographic record of the UK's cultural heritage**.

Photographs should be archived, linked to their corresponding heritage sites, and freely available for anyone to retrieve and use.

There are already organisations working towards similar goals. The most obvious example is the Wikimedia Foundation, through its annual [Wiki Loves Monuments](https://www.wikilovesmonuments.org) photography competition. [Europeana](https://www.europeana.eu/en) also curates heritage digital assets, and many institutions maintain some form of library of content.

I've also since discovered [ARGUS](https://www.argus-project.eu/), an academic project working in a similar space.

What I wanted to explore was something slightly different: **open governance**.

There are roughly half a million listed heritage sites in the UK alone. Documenting them, let alone keeping an evolving photographic record of each, is not something a small organisation can realistically achieve on its own.

It requires crowdsourcing, and more importantly, it requires a system in which participation doesn't depend on a central organisation deciding who can contribute and what happens to the data.

My view is that cultural heritage belongs to everyone. It should be accessible to everyone, and documenting it should be a shared responsibility.

## The storage problem: why IPFS?

Once you start thinking about this at scale, the storage problem becomes quite significant.

We're not talking about a one-off collection of scans. We're talking about an evolving archive, potentially containing millions of photographs, with new contributions arriving continuously.

Hosting and serving all that data through a conventional centralised infrastructure creates two problems:

1. Someone has to pay for it indefinitely.
2. The entire archive becomes dependent on whoever operates that infrastructure.

I didn't want this to turn into a permanent fundraising exercise, nor did I want the project to depend on a single organisation keeping its servers running.

What I wanted was something closer to BitTorrent: a distributed network where participants can independently store and serve the same data.

The technology I settled on is [IPFS](https://ipfs.tech).

IPFS is a content-addressed storage and distribution protocol. Rather than identifying a file by its location on a particular server, it identifies it by its content.

Each file gets a **Content Identifier (CID)**. Anyone can retrieve that file using its CID, provided a node on the network has a copy available.

Nodes can **pin** CIDs to indicate that they want to retain and serve particular content. Multiple nodes can independently pin the same data, providing redundancy without requiring a central storage provider.

This gives us the underlying storage layer.

Of course, IPFS doesn't guarantee that data will remain available forever. If every node stops pinning a particular file, it effectively disappears from the network. Building sufficient redundancy is therefore an important part of the project.

## Keeping track of the data: Git

Having a way to store and distribute photographs is only half the problem.

We also need to know which photographs belong to which heritage sites, who contributed them, and how the associated metadata evolves over time.

I wanted to avoid having a central curator responsible for maintaining this information.

The solution I'm currently experimenting with is Git.

The idea is simple: each heritage site gets its own repository, containing a manifest listing its associated photographs and metadata.

Contributors can upload a photograph to IPFS, obtain its CID, and submit a pull request to add it to the site's manifest.

Each contribution is signed using the contributor's cryptographic key. This allows us to verify who submitted an entry and whether it has subsequently been modified.

In principle, this gives us a distributed, version-controlled record of contributions, without requiring the photographs themselves to live inside Git.

The index tying these repositories together is [HeritageRepos](https://github.com/pierre-wilmot/HeritageRepos): a single file mapping each listed site to its Git repository. It's modest for now, with just two entries, [the Crow Stone](https://github.com/pierre-wilmot/TheCrowstone) and the [tomb of Mary Ellis](https://github.com/pierre-wilmot/MaryEllisTomb), both maintained by me.

I'd love your help changing that. Start a repository for a site near you and open a pull request to add it to the index, or contribute photographs to an existing one. You can also fork the index itself and maintain your own: the more independent copies and maintainers there are, the closer this gets to being properly distributed.

There are still some unresolved questions here. Individual repositories need maintainers, and that reintroduces some of the centralisation I was hoping to avoid.

I'm still working on this part of the architecture, and I'd particularly welcome suggestions from anyone with experience in distributed systems or open-source governance.

## The governance problem

Ultimately, I'd like to get closer to something like Bitcoin's approach to decentralisation.

Not necessarily by introducing a blockchain, but by exploring how a system can operate without a central authority while remaining resilient to malicious actors.

There are several interesting problems to solve:

- **Verifying contributions.** How do we establish that a photograph actually belongs to the heritage site it is being submitted against? One possibility is geometric registration: comparing the photograph against existing imagery or 3D reconstructions of the site.
- **Content moderation.** How do we prevent inappropriate or malicious content from entering the archive without relying on a central moderation team?
- **Privacy.** How do we deal with photographs containing identifiable faces, private property or other sensitive information? This is particularly important because, once content has been distributed and replicated across IPFS, guaranteeing its removal becomes practically impossible.

Automated checks could help with some of these problems, including image classification, face detection and geometric verification.

None of these are completely solved, and I don't think they should be treated as trivial implementation details. They're fundamental to making a genuinely open system work.

## A distributed data layer

In its current state, the project uses IPFS for image storage and Git for metadata and version control.

Together, they provide a data layer that is independent of any single storage provider or hosting platform.

The data is released under the [Creative Commons Attribution-ShareAlike 4.0 licence (CC BY-SA 4.0)](https://creativecommons.org/licenses/by-sa/4.0/), making it available for anyone to retrieve, process and build upon.

This is an important distinction: I don't want to build another website that happens to contain a collection of photographs. I want to build **infrastructure** that other people and projects can use independently.

## Open data doesn't mean non-commercial

One thing I'd like to make explicit is that I fully expect, and actively welcome, commercial products being built on top of this data.

Creating a useful experience from raw photographs and 3D scans is hard work. Building polished viewers, educational applications, virtual tours, heritage research tools or commercial services requires time, expertise and investment.

If we want those things to materialise, people need to be able to make money from them.

My intention isn't to build a free alternative to every possible commercial product. It's to make the underlying data freely accessible, so that anyone can build something on top of it.

The distinction is important: **the data layer is a shared resource, not the finished product.**

I want to remove the barriers to accessing and using cultural heritage data, while leaving the door wide open for individuals, researchers, businesses and developers to create value from it.

If someone builds a fantastic commercial application using these scans, that's a success for the project, not a contradiction of its principles.

The more useful things people build on top of the archive, the more value the underlying data creates for everyone.

## Making participation as easy as possible

One idea I'm particularly keen on exploring is providing small, self-contained nodes to cultural institutions around the country.

Imagine a Raspberry Pi, an SSD and a network connection. Plug it into the institution's router, and it automatically joins the network, pinning and serving a portion of the archive.

The institution doesn't need to understand IPFS, manage servers or maintain any particular software. It simply contributes a small amount of storage and bandwidth.

The hardware is relatively inexpensive, and the ongoing electricity costs should be modest.

With enough independent nodes distributed across the country, we could build a network with meaningful redundancy, where the loss of any individual participant doesn't threaten the archive.

It also creates an interesting opportunity for museums, local history societies, libraries and other cultural institutions to contribute directly to preserving the UK's heritage.

## What's next?

The map and the underlying data infrastructure are only the beginning.

The next step is to start turning this growing collection of photographs into 3D reconstructions.

That's where my background in computer vision and photogrammetry comes in, and it's something I'll cover in the next post.

I'd also love to hear from anyone working on distributed systems, cultural heritage digitisation, or open-source governance. There are plenty of unsolved problems here, and I'm very interested in other people's ideas.

You can explore the project here: **[UK Heritage Map](https://heritage-map.theklonefactory.com)**

Stay tuned!
