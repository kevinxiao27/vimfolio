## Foreword

*This is my inaugural blog post on my personal site! I’m writing this with the intent to create a series that serves as an accompaniment to your typical distributed systems undergraduate coursework. It might also be useful if you’re interested in learning about distributed systems and what they entail beyond keywords and vague notions of concepts. I aim to: (1) demonstrate motivations for the existence of the field, (2) briefly explain the crux of ideas, and mostly (3) provide some colour in what I personally find interesting.*

## Introduction

Distributed systems are ubiquitous in modern computing, but are often invisible to the average person using these systems.[^1]

[^1]: Speaking generally, {invisibility, transparency} is a desirable trait for distributed systems. When users are aware, it is usually because the system has failed to maintain the illusion of a single machine.

When you use Google Drive, you expect to be able to **access** data not on your personal computer without knowing the physical **location** that the data is actually stored. There are a plethora of other properties we care about, but I’ll mainly focus on what makes a distributed system, distributed. Let’s take a look at some definitions now:

<div class="callout">

Distributed systems deal with multiple computers that must communicate by exchanging messages over a network, to accomplish some goal.

</div>

I’ve paraphrased my definition above from Lamport, but he’s also written another definition which illuminates the key problem of this field:

<div class="callout">

“A distributed system is one in which the failure of a computer you didn’t even know existed can render your own computer unusable.”

</div>

This quote plays spoiler to the unavoidable nature of failure, and it is infeasible to account for the total set of possible failures all at once.[^failures] However, by making some smart assumptions we’re able to provide guarantees about the systems that we create.

[^failures]: In reality, we are able make these assumptions because we note that most failures are independent, as in a disk that fails on one server does not cause a catastrophic ripple effect of disks failing elsewhere. We even extend these assumptions to software bugs and undefined behaviours, as the makeup of a distributed system is heterogenous: with the abstraction of the network we assume that regardless of computer architecture they can correctly interface all the same.

Now, I’ve done my due diligence and skimmed over a total of two different syllabuses for distributed systems at my alma mater. These courses are well structured and take a classical approach: discussing failure semantics, communication primitives like RPCs, or concurrent programming are necessary for a comprehensive overview. Instead I’d like to provide a top-down perspective, and start with functionality we desire so if you, the reader, ever pick up the material it’ll be easier to make connections between concepts and applications.

I’ll be using the distributed file system as the main example in my series, as I imagine it’s something most people are familiar with, and there are different variants that with slightly tweaked assumptions allow us to play with different concepts. Today’s blog will discuss the nature of data, or rather data **consistency** models.

## Consistency Models

Anecdotally, the first thing I learned about distributed systems was a theorem with three letters: CAP. My professors have avoided discussion on these ideas at the beginning of a course, and for good reason. Instead, I think it’s more fruitful to have a strong understanding of consistency models as it will provide a better characterization of applications and features you’ll encounter.

A consistency model is a set of requirements that we guarantee about what a user will see when reading data that other people are writing to at the same time.

Without adequate background, many people, including myself, begin with the understanding that Network-**P**artitions just means having to deal with network failures, so of course you have to pick between consistent and partition-tolerant (CP) systems, and available and partition-tolerant (AP) systems. You can only pick two of three, right? You may have also heard that CP systems are strongly consistent, and AP systems are eventually consistent. Getting past the fact that one of these categories doesn’t have consistency in its name but has consistency as a property, strong consistency and eventual consistency are real models. However, labelling every system as CP or AP is misleading. These choices only manifest when a network is partitioned, and there is a spectrum between availability and consistency, as we’ll come to learn with some different consistency models.

Firstly, network-partitions are issues that real systems face and must be tolerant of, but let’s instead take the perspective of what we care about in a distributed system. It turns out, every property is a combination of two properties:

Safety - nothing bad can ever happen

Liveness - something good eventually happens; the system progresses[^2]

[^2]: As described to me by a mentor, Alpern and Schneider’s paper was actually a surprising result. At first glance it sounds blasé, as if reflexive that we like good things and dislike bad things. However, expressing every single property we care about as a combination of safety and liveness is very useful and I hope to one day write more extensively about this and how it relates to my research.

Let’s return from our detour now and think about Google Drive, again in terms of data. For users, safety means that when the app says our file is stored in the “cloud,” we won’t lose it. Again, liveness might mean that renaming a file is an operation that will eventually be seen by every client belonging to a user. Nothing crazy yet. We can’t hide behind abstraction forever, and the cloud is just a collection of computers passing messages once again; we have a distributed **file** system at our hands.

Google Drive is modelled **like** a file system. Applications like Notion, Dropbox, and iCloud also work like file systems for the user. I’m going to go out on a limb and assume you have used a file system on your own computer before, maybe through a GUI like Finder or File Explorer. The distinction between a *distributed file system* and the one on your computer is that the former is attempting to provide the illusion that it works the same way as the latter. In reality, there is likely a cluster of computers in active communication to maintain this.

I’ll explain the architecture and evolution of some common distributed file systems in another post, but just grant me that it’ll be important to understand consistency models to characterize practical applications.

In practice, many systems are **Eventually Consistent** - meaning an operation that occurs will eventually be seen by all nodes in a system, and that their values will eventually converge. This is typically the simplest to implement and for many use cases is fine. For example, take the like count on an Instagram post: you might see a different like count than your friend on their phone, but if there are no new likes for a while, eventually everyone sees the same count.

However, there are some systems that would like to capture the nuance of causality, which we describe as a **Causally Consistent** model. With a bit more formality, for events A and B, if A happens before B, then our system must observe events respecting that order too. If, in a group chat, Alice saw Bob’s text to go climbing at Progression, and replied with a yes, everyone else will observe that Bob’s text precedes Alice’s. I’ll also mention that this consistency model implies some events are concurrent, and no ordering requirement is necessary.

**Sequential consistency** is a popular consistency model, where we define that every computer participating in the system sees each computer’s events in the order that they were created, and that it must be possible to create a total ordering of events across all computers where every read returns the most recent write before it.[^stronger] The semantics of sequential consistency are applicable even on a single computer, but it is easier to understand when seeing an example of it being violated:

[^stronger]: It’s definitely less obvious as our consistency model becomes stronger, how a developer can provide these guarantees for users. This will be discussed more at length in future posts, but if you’re curious about causal consistency and sequential consistency, take a look at [Lamport clocks and causality](https://lamport.azurewebsites.net/pubs/time-clocks.pdf) and [Tra’s vector time pairs for file synchronization](https://dspace.mit.edu/handle/1721.1/30527) for the respective models.

<figure class="typst"><img src="sequential-consistency.svg" alt="Four processes, each row in program order. P1: W(X, 1). P2: W(X, 2). P3: R(X, 1), then R(X, 2). P4: R(X, 2), then R(X, 1). Let A be P1’s W(X, 1) and B be P2’s W(X, 2). P3 reads 1 then 2, so A → B. P4 reads 2 then 1, so B → A. It is impossible to satisfy both."></figure>

Finally, we make it to strong consistency, which I’ll more formally term as **Linearizability**. This is what the consistency in CAP refers to, and means that every computer is able to see events in the same order, and this order must respect real time: if one event finishes before another begins, it comes first. There are many abstractions built upon this model like distributed locks, and in practice maintaining it often uses a consensus protocol like Raft.[^3]

[^3]: I genuinely do believe that Raft is intuitive and also very useful for understanding the idea of quorums for consensus algorithms and beyond (like for practical Byzantine fault tolerance). Be wary of those who state that these ideas are complex beyond comprehension. Frankly, I don’t believe they’ve taken the time to learn it.

As we have just learned, there are different extents to which we would like to maintain the illusion of using a single computer, or as I like to think of it, different extents to which we can acceptably lie to a user.[^4] If you’ve taken a distributed systems course and felt these consistency models were disconnected from anything practical, I can’t fault you. Without context, they’re hard to conceptualize. However, I do love these ideas, and I do love this field.

[^4]: I am click-baiting here, but the latter half of the definition of distributed systems, where many computers must pass messages, is doing some heavy lifting, because I barely discussed computer networks in this blog. One property that naturally comes with using networks is latency, and I love the etymology of the word. In Latin, latent refers to something that is hidden/yet to be made visible; I like to read it as something that is true but yet to be known as such. A corollary of this statement would be that distributed systems are about how much of the true state of our system we can reveal, while we deal with networks characterized as partially synchronous or asynchronous.

Thanks for reading,\
Kevin

## References

1. Lamport, Time, Clocks, and the Ordering of Events in a Distributed System (1978), for the paraphrased definition, "happens before", and Lamport clocks: <https://lamport.azurewebsites.net/pubs/time-clocks.pdf>
2. Lamport, email on distribution (28 May 1987), for the quoted definition: <https://lamport.azurewebsites.net/pubs/distributed-system.txt>
3. CPSC 416 course site (2026W1), for the syllabus comparison: <https://www.cs.ubc.ca/~ibouache/cpsc416-2026w1/>
4. Gilbert and Lynch, Brewer's Conjecture and the Feasibility of Consistent, Available, Partition-Tolerant Web Services (2002), for CAP, and its consistency meaning linearizability: <https://www.cs.cornell.edu/courses/cs6464/2009sp/papers/brewer.pdf>
5. Alpern and Schneider, Defining Liveness (1985), for safety and liveness: <https://www.cs.cornell.edu/fbs/publications/DefLiveness.pdf>
6. Jepsen, Consistency, for consistency models in general: <https://jepsen.io/consistency>
7. Lamport, How to Make a Multiprocessor Computer That Correctly Executes Multiprocess Programs (1979), for sequential consistency: <https://lamport.azurewebsites.net/pubs/multi.pdf>
8. Jepsen, Linearizability, for strong consistency: <https://jepsen.io/consistency/models/linearizable>
9. Ongaro and Ousterhout, In Search of an Understandable Consensus Algorithm (2014), for Raft: <https://raft.github.io/raft.pdf>
10. Castro and Liskov, Practical Byzantine Fault Tolerance (1999), for PBFT: <http://pmg.csail.mit.edu/papers/osdi99.pdf>
11. Cox and Josephson, File Synchronization with Vector Time Pairs (2005), for Tra: <https://dspace.mit.edu/handle/1721.1/30527>
