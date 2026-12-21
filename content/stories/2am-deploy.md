---
title: "The 2 a.m. Deploy"
summary: "A production alert wakes you in the middle of the night. Fiction, though the bug might feel familiar."
tags: ["Fiction", "On-call", "Debugging"]
minutes: 5
mood: night
---

# start
@title The alert
@place Bedroom
@time 2:07 a.m.
@mood night

Your phone lights up the ceiling.{pause=700} Then again.
Phone:: {shake}Report export timing out.{/shake} {code}47 retries.{/code}
The dog at the foot of the bed lifts one ear.
The cat {slow}doesn't bother.{/slow}

* [Open the laptop](laptop)
* [Read the alert properly first](phone)
* [Ignore it. Sleep is a feature.](snooze)

# snooze
@title Snooze
You roll over.{pause=900} Thirty seconds later the phone buzzes again.{pause} And again.
The cat walks across it, which somehow {bounce}acknowledges three more alerts.{/bounce}

* [Fine. Open the laptop.](laptop)
* [Read the alert properly this time](phone)

# phone
@title The host name
You squint at the screen. The host name ends in {code}-staging{/code}.
Someone pointed staging alerts at the on-call phone.
Production is {wave}fast asleep,{/wave} like you were.

* [Mute it and go back to sleep](back-to-bed)
* [You're awake now. Fix it anyway.](laptop)

# laptop
@title The job log
@place Desk
@time 2:14 a.m.
@mood screen
The VPN connects on the third try.{pause=600}
The job log shows every run dying at {big}exactly 30 seconds{/big}, all on the same 50,000-row report.

* [Open the slow-query log](queries)
* [Raise the timeout to 10 minutes and push](hotfix)

# hotfix
@title The hotfix
@mood tense
You edit the config straight on the server. Save. Restart PHP-FPM.
The export page loads.{pause=900} So does a {shake}{big}500{/big}{/shake} on the login page.
There is a stray character on {code}line 41{/code}.

* [Roll back to yesterday's config](rollback)
* [Fix it live, quickly](hotfix-again)

# hotfix-again
@title Second edit
{fast}Second edit. Save. Restart.{/fast}{pause=700} Login works.
Now the config cache is stale, and every page is using {slow}last week's database password.{/slow}

* [Roll back. Now.](rollback)

# queries
@title The slow-query log
@mood screen
The log is a wall of identical queries: one per row, each fetching the same related record.
Fifty thousand rows.{pause} Fifty thousand {bounce}and one{/bounce} queries.
A classic {big}N+1{/big}.

* [Eager-load the relation](eager)
* [Add an index and hope](index)

# index
@title The index
The index helps,{pause=500} {small}a little.{/small}
30 seconds becomes 26. The timeout {slow}does not care about your feelings.{/slow}

* [All right, eager-load it](eager)

# eager
@title Eager loading
One query instead of fifty thousand.
Locally the export now finishes in {wave}under five minutes.{/wave}
But the browser still has to sit there and wait for it.

* [Move the export to a queued job](morning)
* [Ship it as is](ship)

# ship
@title Shipped as is
Production run: {code}4 min 40 s{/code}. The browser gave up at 60.
Somewhere on the server, a perfect spreadsheet finishes generating{pause=600} {fade}for nobody.{/fade}

* [Queue it properly](morning)

# morning
@ending Morning, hero
@place Kitchen
@time 7:02 a.m.
@mood dawn
A queued job, chunked writes, and a download link when it's ready.
The 7 a.m. report arrives in {big}three minutes.{/big}
You write a short postmortem, close the laptop,{pause} and the dog decides it's {bounce}time for a walk.{/bounce}

# rollback
@ending Rollback at dawn
@time 5:48 a.m.
@mood dawn
Yesterday's config goes back on. Login works.
The export still times out, but at least it times out {fade}politely.{/fade}
You write "never edit production by hand" on a sticky note.{pause=800} {small}You have a lot of these sticky notes.{/small}

# back-to-bed
@ending Back to bed
@place Bedroom
@mood night
Staging can wait until morning.
You file a ticket titled {code}Who routed staging to my phone?{/code} and put the phone face down.
The cat has taken your pillow.{pause=900} {wave}You let it.{/wave}
