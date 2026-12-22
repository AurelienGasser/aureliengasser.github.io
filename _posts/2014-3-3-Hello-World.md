---
layout: post
title: A Dive into Stack Overflow Jobs Search
---

[Machine Learning](https://medium.com/tag/machine-learning?source=post_page---header_tags--62bc6e628f83------------------------------------------)

[Data Science](https://medium.com/tag/data-science?source=post_page---header_tags--62bc6e628f83------------------------------------------)

A Dive into Stack Overflow Jobs Search
======================================

[![Aurélien Gasser](https://miro.medium.com/v2/resize:fill:64:64/0*4oe3uePQkOo9L4-u.)](https://medium.com/@aurelien.gasser?source=post_page---byline--62bc6e628f83------------------------------------------)

[Aurélien Gasser](https://medium.com/@aurelien.gasser?source=post_page---byline--62bc6e628f83------------------------------------------)

14 min read

·

May 24, 2017

[nameless link](https://medium.com/m/signin?actionUrl=https%3A%2F%2Fmedium.com%2F_%2Fvote%2Fp%2F62bc6e628f83&operation=register&redirect=https%3A%2F%2Fmedium.com%2F%40aurelien.gasser%2Fa-dive-into-stack-overflow-jobs-search-62bc6e628f83&user=Aur%C3%A9lien+Gasser&userId=54629461cefc&source=---header_actions--62bc6e628f83---------------------clap_footer---------------------)

--

7

[nameless link](https://medium.com/m/signin?actionUrl=https%3A%2F%2Fmedium.com%2F_%2Frepost%2Fp%2F62bc6e628f83&operation=register&redirect=https%3A%2F%2Fmedium.com%2F%40aurelien.gasser%2Fa-dive-into-stack-overflow-jobs-search-62bc6e628f83&user=Aur%C3%A9lien+Gasser&userId=54629461cefc&source=---header_actions--62bc6e628f83---------------------repost_header---------------------)

[nameless link](https://medium.com/m/signin?actionUrl=https%3A%2F%2Fmedium.com%2F_%2Fbookmark%2Fp%2F62bc6e628f83&operation=register&redirect=https%3A%2F%2Fmedium.com%2F%40aurelien.gasser%2Fa-dive-into-stack-overflow-jobs-search-62bc6e628f83&source=---header_actions--62bc6e628f83---------------------bookmark_footer---------------------)

Listen

Share

About two years ago, a significant event happened at Stack Overflow: a new system, named Providence, was released. Providence would allow us to tell which technologies a visitor is interested in, and measure the “fitness” between a visitor and a job.

More generally, the release of Providence marked a stepping stone in Stack Overflow’s continuous effort to be “smarter” and invest in data science. There’s a [great series of blog posts](https://kevinmontrose.com/2015/02/04/providence-matching-people-to-jobs/) about Providence if you want to know more about it. Go ahead and read it, I’ll wait.

As a developer on the Jobs team, I started working on using this new power to help you find a new, better job. My adventures in doing so is what this blog post will (mostly) be about.

![On your Stack Overflow profile, job match preferences give us hints about your interests](https://miro.medium.com/v2/resize:fit:1400/format:webp/0*_0YK_J9L-qaAI8fX.)

How to immediately fail
-----------------------

Job matches. Interesting jobs. Recommended jobs. Whatever we call them, they are tricky to get right. Every person has a different set of requirements and different preferences. Some people want to relocate from the USA to Norway, and some people won’t consider a job that is more than 5 miles away from home. Some people don’t want to work at a startup; some people _exclusively_ want to work at a startup. You see what I’m getting at: there’s no one solution that fits it all. But that’s what we tried to do anyway.

![Cover letters are as diverse as the humans behind them](https://miro.medium.com/v2/resize:fit:1000/format:webp/1*-iJSjw2yO-IsKwzldpoxTw.png)

Before we introduced personalized job search results (“_job_ _matches”_), the default sort on [Stack Overflow Jobs](https://stackoverflow.com/jobs?utm_source=so-owned&utm_medium=blog&utm_campaign=gen-blog&utm_content=blog-link) was “most recent.” It was _okay_, but not great. One of its problems was that it would show you jobs that had just been posted, regardless of your interests, and _even if they were_ _on the other side of the planet_. We could clearly do better.

With Providence, we now had a new tool in our toolbox. We could determine, for each job, a score between 0 and 1 representing how well a job’s technologies fit those of a visitor. Instead of showing most recent jobs first, why not show jobs that are a good fit in terms of technologies? It’s not perfect either, but at least it’s relevant to _you,_ so it should perform better, right?

Well, not exactly. Our first A/B test showed a dramatic drop in CTR (Click Through Rate). Nearly 50% fewer visitors were clicking on search results! This first failure opened the door to a question which is harder than it looks…

![Evidence of massive failure](https://miro.medium.com/v2/resize:fit:1400/format:webp/0*VqUr-t4SFccUlBlL.)

What the heck makes a job interesting?
--------------------------------------

We knew that Providence alone was not working (the user-job fit in terms of technologies). But we also knew that most recent jobs were not great either. So, where to go from there?

We knew that _distance_ was an important factor: most people want to work near where they live. And maybe showing recent jobs was not _that_ bad: after all, it performed better than our new and fancy “Providence value function”.

So we did just that: we multiplied the user-job distance (we got the user’s location from their IP address) by the age of the job (the number of days since it was posted). That gave us a “score”, and we sorted jobs by _that_.

```
_// The formula of the first matching algorithm.
// distance and age are normalized between 0 and 1
_score = (1 - distance) * (1 -age)
```

This time, it worked! Actually, it worked great.

![Much better. More people clicked on an apply button (+42% sessions)](https://miro.medium.com/v2/resize:fit:1400/format:webp/0*A_C0zH1VbCZjcQc3.)

We now knew two things:

*   The age of the job is important
*   The distance between the user and the job is important too

But _in what measure_? Is the distance as important as the age? Is the distance 3x more important? To answer this question we created a _lot_ of charts, like these:

![The distribution of job applications (U.S. visitors). You might notice there’s a distance after which job applications become much more sparse: that’s the distance between NYC and LA.](https://miro.medium.com/v2/resize:fit:1400/format:webp/1*Tcy53GBZwv6IotkXgT5aEA.png)

The right-hand graph (in purple) tells us that the density of applications decreases with distance. It makes sense: visitors _prefer nearby jobs_. The age of the job doesn’t have as much of an impact, except for _very_ recent jobs (published within the last day) which receive a lot of applications.

Using this density data, we performed [linear regression](https://en.wikipedia.org/wiki/Linear_regression) to predict, based on a (distance, age) pair, how likely it is for a user to apply.

![Source code and output of linear regression in R](https://miro.medium.com/v2/resize:fit:1024/format:webp/1*li-_mgeRowfHi-ZnazUX8A.png)![Plot of formula obtained with linear regression](https://miro.medium.com/v2/resize:fit:712/format:webp/1*6xFVvc0sESDuu88JiaQZnQ.png)

Since the number of applications decreases _exponentially_ with distance (not _linearly)_, we need to use a slightly fancier equation with an exponential:

```
_// The matching algorithm formula
score = e^(A * distance + B * age + C * (1 — distance) * (1 — age))_
```

Note that it’s still linear regression: we just predicted the _logarithm of the number of applications_ instead of, previously, the raw number of applications.)

![The interestingness of a job declines sharply with distance.](https://miro.medium.com/v2/resize:fit:712/format:webp/1*6LFoBe5ckQZBNRRd3I3Eeg.png)

Providence, we haven’t given up on you
--------------------------------------

So, now we have a formula, based on recency and distance, which surfaces jobs that are relevant to visitors. Great! But wasn’t the whole point of “interesting jobs” to leverage the power of Providence (which tells us how well a job fits a visitor in terms of technologies)?

After failing to use Providence correctly, we went off-track for a while. But we’re still convinced that our newest tool can give us some special insight about our visitors. And now we’re ready to give it a second try.

At this point, re-introducing Providence was simply a matter of adding a new parameter to our density analysis and our formula. The computer is still in charge of deciding how much importance we give to each of our three parameters (with “linear regression”): distance, age, and, now, Providence score. (While we’re at it, let’s move away from linear regression and use [Poisson regression](https://en.wikipedia.org/wiki/Poisson_regression) instead: it’s a more relevant technique since we’re trying to predict the number of applications, a natural number.)

Finally, why only three parameters? There are many other important factors when deciding which job is interesting for you.

![New ingredients make the matching algorithm tastier](https://miro.medium.com/v2/resize:fit:800/format:webp/1*S2wRNNchuZN-hTa8XPqPfQ.png)

Job match preferences
---------------------

We know there are even more dimensions that might make a job relevant to you, like _seniority, salary, industry, developer type (“full stack”, “mobile”)_ and others. To express these, we introduced [job match preferences](https://stackoverflow.com/users/jobsearch/current?utm_source=so-owned&utm_medium=blog&utm_campaign=gen-blog&utm_content=blog-link).

As you’ll recall from above, each parameter in our “interestingness” formula has an associated _weight_. It determines how much this parameter impacts the match score (aka interestingness score). Initially, we didn’t have any data: job matches preferences were very new, and as such mostly empty. Because of the lack of data, we couldn’t calculate the weight of these new parameters (like we did previously with Poisson regression). So we made the weights up. We referred to them as “yay weights” because why not?

![Job match preferences are used to surface interesting jobs](https://miro.medium.com/v2/resize:fit:1400/format:webp/0*iNDH7WiviQI20F9p.)

However, users did fill up their match preferences over time. It supplied us with enough data to identify _correlations_ between user match preferences, job listings, and job applications. We were able to use this data to run Poisson regression and calculate new weights.

We had achieved our goal: we didn’t have to choose how each parameter should affect the interestingness of a job. Instead, data analysis could _tell us_.

But we still had an issue: the interestingness formula was biased by the _availability_ of jobs. For instance, let’s imagine that 95% of the job applications in our database are remote jobs (jobs which allow remote work). Our method would infer that remote jobs are much more interesting than non-remote jobs. But that’s not necessarily true! It could simply mean that our database contains many more remote jobs than non-remote jobs! Following the same logic, we were giving too much (or too little) importance to some parameters in the interestingness formula. We corrected this issue by normalizing the number of applications based on job availability.

![The weight assigned to each parameter. (This is very secret, please do not leak)](https://miro.medium.com/v2/resize:fit:1186/format:webp/1*BDNVzEYJrIn-XfwaEEXVPg.png)

Simulation and genetic algorithms
---------------------------------

The matching algorithm was improving, and we were seeing more engagement.

![An uncompressed dataset for the learning process weighs around 800MB](https://miro.medium.com/v2/resize:fit:1400/format:webp/0*GqHJ1sIJ-py8QybL.)

Regularly, we would introduce some kind of change to the matching algorithm (add a new parameter, like “salary” or “industry” for instance), or we would fix a bug in the generation of the input dataset.

In those cases, we would re-run the learning process (Poisson regression, remember?) and collect a new set of weights. We had _no guarantee whatsoever_ that these new weights were _better_ than the previous ones. We basically just hoped so. We crossed our fingers and started an A/B test, which would take weeks to detect an improvement, and most of the times it didn’t detect anything. Our process to improve the matching algorithm was very slow, and we were wasting a lot of time.

So we took a new approach. For each past job application, _we simulated what the search results would have looked like for the visitor who applied._

![In this run of the job matching simulator, we were able to position the job applied to on the first page of search results in 32.49% of cases. The run took a total of 0.5 seconds, versus 2 weeks for an A/B test.](https://miro.medium.com/v2/resize:fit:1400/format:webp/0*eMaurhQS-4pxzKZU.)

Here’s how the job matching simulator works:

*   Take a set of weights, e.g. `{age: 0.2, distance: 1.42, industry: 3.08, …}`
*   For each past job application, for each job listing which was running at the time of the application, compute a score using this set of weights, i.e. `score = 0.2 * AgeDays + 1.42 * LogDistanceMiles + 3.08 * IndustryMatch …`
*   Sort the jobs by descending score and check the position in this sorted list of the job the candidate applied to: this gives us a _rank._ Example: “for application 123, we ranked the job in the 6th position”
*   Compute the average of ranks across all job applications

Averaging the ranks would then give us a _measure of the performance_ of the matching algorithm. _The smaller the average rank, the better we were at sorting jobs._ We could try many variations of the interestingness formula, many different combinations of weights, run a simulation, and get a measure of how much better we were at sorting jobs _within seconds._ Much better than having to wait several weeks for the results of an A/B test!

The average rank is only one of the measures we used to evaluate the performance of the matching algorithm. Instead, we currently use the “probability that a job at this rank will be clicked “ — based on actual measured clicks by rank (see chart below)

![The higher a job is in the list of results, the more clicks it gets. Each graph represents a page (page 1, page 2, …) Notice how the last result on the first page gets more clicks than the first result of page 2.](https://miro.medium.com/v2/resize:fit:1008/format:webp/0*EPFBAyutf_C6dc3m.)

We were now able to try a new set of weights, and get an almost instantaneous measure of its performance: why not take advantage of it? We developed a [genetic algorithm](https://en.wikipedia.org/wiki/Genetic_algorithm) which would try thousands of possible sets of weights, and keep only the best one. Until recently, that’s how we obtained the matching algorithm weights used in production.

![Genetic algorithm running on 56-core machine](https://miro.medium.com/v2/resize:fit:1400/format:webp/0*30lkJ9vZnJqcBecf.)![The matching algorithm: combining parameters to calculate the score for a job](https://miro.medium.com/v2/resize:fit:1204/format:webp/1*tH7TnL9-4nWA0DLVtO8NKQ.png)

Matches, matches everywhere
---------------------------

Job matching was maturing, and we were ready to take full advantage of it. More than ever, we were confident in its potential to help our users find their dream job. And we knew it could give Stack Overflow Jobs a competitive advantage. As a result, we made some changes to make job matches more prominent throughout our features.

Until that point, the matching algorithm had exclusively been used on the homepage of Stack Overflow Jobs. In other words, as soon as you entered a keyword like “C++” or a filter like “junior jobs” the matching algorithm was not used anymore. Instead, jobs were sorted using our underlying search engine, Elasticsearch. We decided to make the “matches” sort the default sort option for all searches: A/B testing confirmed this change increased the number of job views and applications. Yay.

![The matching algorithm powers all job searches](https://miro.medium.com/v2/resize:fit:1400/format:webp/0*ZbvZrqEU2o80wpNo.)

Job alerts, which allow you to receive new job listings directly in your email inbox, were updated to take advantage of the matching algorithm. This meant that the most interesting jobs would now be displayed first in the email. Wanna try it out? [Enter your search criteria](https://stackoverflow.com/jobs?utm_source=so-owned&utm_medium=blog&utm_campaign=gen-blog&utm_content=blog-link) and click “Create alert.”

![The job alert email shows the most interesting jobs first](https://miro.medium.com/v2/resize:fit:1400/format:webp/0*ifHyhKBwzPO2LI0v.)

Around the same time, we introduced [many other improvements to job search](https://meta.stackoverflow.com/questions/336846/upcoming-improvements-to-job-search), including a ton of new search filters and a revamped, more efficient UI.

R and optimization
------------------

Using a genetic algorithm to find optimal job matching weights worked great, but it was very inefficient. Actually, it’s only when we discovered a better alternative that we realized how inefficient it really was.

Finding the optimal combination of weights for the matching algorithm is an [optimization problem](https://en.wikipedia.org/wiki/Optimization_problem): our goal is to _minimize the median rank_ of the jobs applied to. The lower the median rank, the better we are at predicting the jobs the visitors are going to apply to. There are many techniques to tackle optimization problems. What worked best is the [optim](https://stat.ethz.ch/R-manual/R-devel/library/stats/html/optim.html) function offered by the R language. It uses a technique called [gradient descent](https://en.wikipedia.org/wiki/Gradient_descent), which performs much better than genetic algorithms in our case. The weights it finds are slightly better, and more importantly, it is _about 70x faster_. Concretely, finding the best combination of weights now takes about 10 minutes, versus about 12 hours with a genetic algorithm!

![The relative contribution of parameters in the interestingness score. “Current” and “New” refer to versions of the matching algorithm.](https://miro.medium.com/v2/resize:fit:1110/format:webp/0*Ljq1IAWhLeLyRWm2.)

Writing our own genetic algorithm in C# was a bad idea. It took us weeks to implement, test, and optimize. Not to mention all the time spent waiting for results. There was a better solution available all along (the optim function in R). Because we didn’t do proper research, we overlooked it and lost time. _Sigh._

Switching from a C# implementation to R offered other benefits, like the possibility to create beautiful [R Markdown](http://rmarkdown.rstudio.com/) reports, and much faster simulation with native matrix operations. Indeed, since the interestingness score is a linear combination (`score = a * Distance + b * Age + c * ProvidenceScore…`) we can calculate the scores of _all_ _the user-job combinations at once._

We can do so by multiplying a matrix of user-job parameters (dimensions M x N) by a vector of weights (dimension N), where:

*   M is the number of user-job pairs in our dataset (M ≃ 15 Millions)
*   N is the number of matching parameters ( N ≃ 14: Distance, Age, ProvidenceScore, …)

Once we have computed a new set of weights (or “version”), we measure how well it performs compared to the previous version. We do so by running two simulations on a testing dataset: once using the old weights, once using the new weights. In addition, we use a technique called [bootstrapping](https://en.wikipedia.org/wiki/Bootstrapping_(statistics)) where we make the old and new versions compete in a tournament involving subsets of the testing dataset. We record which version “wins” more often.

![Comparing the performance of the current matching weights vs. the proposed new weights. The “100%” number is obtained programmatically with bootstrapping. Here, the new version won all its 10,000 matches against the old version.](https://miro.medium.com/v2/resize:fit:1400/format:webp/0*wgMwsQbgVx_EqRRa.)

Performance
-----------

At Stack Overflow, [performance is a feature](https://blog.codinghorror.com/performance-is-a-feature/). We always grind our gears to make things fast and job search is, of course, no exception.

![We use MiniProfiler to keep track of request timings](https://miro.medium.com/v2/resize:fit:1204/format:webp/0*q2gL8k3_z4qU7OiQ.)

About two years ago, we moved away from SQL Server for job search. Instead, we started using [Elasticsearch](https://github.com/elastic/elasticsearch), a search engine based on Apache Lucene. It provides great features such as [stemming](http://nlp.stanford.edu/IR-book/html/htmledition/stemming-and-lemmatization-1.html) and [suggestions](https://www.elastic.co/guide/en/elasticsearch/reference/current/search-suggesters.html). In a typical job search, the following steps are executed:

1.  (0 ms) Transform the query string (e.g. query=java&location=london) into a an expression tree
2.  (5 to 60 ms) Pass the expression tree to Elasticsearch, and retrieve the list of matching job identifiers (duration depends on number of results)
3.  (0 ms) Retrieve job details for said identifiers from cache: either from the web server’s internal memory (L1) or from redis (L2). Since L1 is virtually always populated, this operation is effectively free.
4.  (1 to 10 ms) Sort the jobs in memory using the matching algorithm and return the desired page of results (duration depends on number of results)

Retrieving job ids from Elasticsearch is the most expensive step. That’s because, since we want to sort the jobs using the matching algorithm, we need Elasticsearch to return _all the results for a given search_ (not just the Nth page of results). Put in another way: the most interesting job could be any of the jobs returned by Elasticsearch, so in doubt we need to return them all. We have plans to make this faster by _running the matching algorithm as an Elasticsearch plugin_, allowing us to perform step 2, 3 and 4 in a single step (and return only the desired page of results).

![An ancient round of performance optimization.](https://miro.medium.com/v2/resize:fit:1400/format:webp/0*TMgWvkvzM--9t2F4.)

A few weeks ago, we shipped another optimization: we now perform all non-keyword searches _directly in the web server’s memory_ (L1 cache), removing the need for Elasticsearch altogether (for those types of searches).

“What about user information?” I hear you ask:

*   Fetching + deserializing a user’s job preferences (JSON stored in SQL) takes less than 1ms
*   Fetching + deserializing a visitor’s Providence profile (JSON retrieved from internal API) takes less than 5ms
*   In both cases, the data is cached in the web server’s memory (L1), so subsequent requests from the same user get it for free.

Future work
-----------

Stack Overflow’s job search has come a long way in the past few years, going from virtually no intelligence to a sophisticated matching algorithm. And there is much more left to do.

Recently, we’ve tried being smarter about job tags by using [tag synonyms](http://stackoverflow.com/tags/synonyms). We’ve also tried surfacing the jobs that were published since your last visit. Unfortunately, none of these attempts were successful in showing more relevant results..

But some other ideas were successful.

We analyzed the most commonly searched terms and optimized our search results to account for variations of the same phrase. For instance, searches for “[ML](https://stackoverflow.com/jobs?sort=i&q=ml&utm_source=so-owned&utm_medium=blog&utm_campaign=gen-blog&utm_content=blog-link)” give the same results as “[machine learning](https://stackoverflow.com/jobs?sort=i&q=machine+learning&utm_source=so-owned&utm_medium=blog&utm_campaign=gen-blog&utm_content=blog-link).” In addition, we’ve incorporated the Elasticsearch internal score to our matching algorithm, so that the interestingness score takes into account how well a job listing matches the keywords entered by the user.

Another idea is to leverage experience tags from users’ [Developer Stories](http://stackoverflow.com/users/story/join): If a user has an open source project which uses redis and a recent professional experience in Java, there is an increased likelihood that this user would be interested in Java / redis jobs. This is something we have been meaning to do for a long time, and is now on the backlog. It should be ready in 6 to 8 weeks.

Finally, the matching algorithm _optimizes for applications:_ it surfaces jobs we think you would be interested in applying to. But you know what would be even better? Optimizing for _hires_. If we can collect more information about which applications lead to a hire_, we can_ not only surface jobs you are likely to apply to, but _jobs you are likely to be hired for_.

Thank you for all your feedback and bug reports on [Meta Stack Overflow](https://meta.stackoverflow.com/questions/tagged/jobs). It is extremely valuable to us, and we are very grateful for your help.

_Looking for a new job? Browse new opportunities on_ [_Stack Overflow Jobs_](https://stackoverflow.com/jobs?utm_source=so-owned&utm_medium=blog&utm_campaign=gen-blog&utm_content=blog-link)_._
