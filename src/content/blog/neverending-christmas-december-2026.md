---
title: "Neverending Christmas: December 2026"
description: "Initial card analysis for the Neverending Christmas event"
date: "2026-12-10"
author: "Araiak"
tags: ["analysis", "gacha"]
draft: false
---

<div data-lang="en">

Merry early Xmas to everyone!  I always love this time of year.  The Xmas lights are out and it gets dark early, which is fun if you enjoy the city lit up at night.  This upcoming event has a number of interesting cards, some that will probably impact the world boss meta, and a bunch of strong cards in general.  The 5★ rate is also doubled for the holidays during the event, so it's a good time to pull.  I guess Xmas is coming early for us.  Before we get to the cards, a quick note on something I found while digging into the world boss teams.

*Update:* Sources are in.  The event runs Dec 20 to Jan 3, with the halfway point on Dec 27 and the exchange open until Jan 5.  The featured banners for :card[2023], :card[2022] and :card[2021] have a pity of 70 instead of the usual 100, so on top of the doubled 5★ rate, everything is at a discount this time.

---

## A Note on Final Wave Abilities

While digging into :card[725] I found a bug in how final wave buffs to the highest ATK allies pick their targets.  These are the abilities that say "at the start of the final wave", where a wave is one round of a battle.  It only matters when the first wave is also the final wave, which in practice means world boss, but there it can be very costly: in the worst cases players see a skill that should hit for 1M hitting for 600k, losing 400k per cast, because the buff landed on the wrong card.  It affects every card with that shape, and here's a few that could be relevant:

- :card[725] — 60% skill DMG to the 2 highest ATK
- :card[492] — 55% skill DMG to the 2 highest ATK
- :card[418] — 50% skill DMG to the 2 highest ATK
- :card[752] — 40% skill DMG to the 2 highest ATK
- :card[1615] — 25% crit rate to the 2 Divina allies with the highest ATK
- :card[616] — 28% DMG to the 2 highest ATK

The short version: the card with the buff picks its 2 targets at its own turn in the team order, so it counts level boosts and normal attack bonds for itself and the cards ahead of it, but not for the cards behind it.

What to do about it in world boss:

- Put the card with the buff in the second slot, or in the reserve.  In the second slot only your leader is ahead of it, so everyone else is ranked on their base ATK plus the leader's level boost, and the result is easy to predict.  In the reserve it waits until everything else has applied and sees everything, although you give up its skill and anything else it does on the field.
- Keep normal attack bonds off the card with the buff and off your leader, since both count theirs.  That includes assist bonds, so move :card[1129] to a card behind the buffer or swap it for an assist with a skill bond.  Skill bonds are safe, they don't change the ATK ranking.  Normal attack bonds are only a problem if they push the card above your carries' base ATK, so a small one is fine as long as the card stays under it.  :card[725] has no room here: her base ATK is so close to :card[1721]'s that even the smallest normal attack bond (5%) puts her above it, so give her skill bonds only.
- With :card[725] in the second slot and only skill bonds, her buff goes to both :card[1721]s, which is what you want.
- :card[1615] has the same problem on the field, and his buff only looks at Divina allies.  In the reserve he's fine.
- There's no way to see in game where the buff landed.  The only check is comparing your skill damage to what you expect, which can be very hard to spot if you aren't normally hitting the damage cap or your :card[1721]s already hit for different amounts.

Why this happens, for anyone who wants the detail: at the start of a battle the game applies abilities in two passes.  In the first pass it goes through your team in order, leader first and helper last, and each card applies its bonds, its basic abilities including level boosts, and its final wave abilities if the first wave is also the final wave.  A reserve level boost like :card[1928] is applied with the leader at the start of the first pass, so it counts for everyone.  The second pass comes after everyone is done and handles the "each wave" abilities and the top ATK abilities with no wave timing, so those see everything.  A final wave top ATK buff on the field is the odd one out: it picks its targets in the first pass, before the cards behind it have applied their level boosts and bonds.  Reserve final wave abilities run after both passes, which is why the reserve is safe.

A few examples of how it goes wrong with :card[725]:

- With :card[1720] ahead of :card[725], :card[1720] gets her +10 levels first while the :card[1721]s behind her don't, so she may jump above a :card[1721] and steal the skill DMG buff.  Her skill doesn't deal damage, so that buff is wasted.
- Normal attack bonds on :card[725] herself count in her own turn, so she can end up buffing herself instead of a carry.
- The helper is always last, so a helper :card[1721] never gets credit for its +10 levels, and no slot order fixes that.  It only gets the buff if no more than one other card ranks above its base ATK.

This will probably get worse over time.  New cards keep coming out with higher base ATK, and a carry without its own level boost can't make that up.  :card[1669] already has more base ATK than :card[1401], so she takes the buff unless :card[1401]'s normal attack bonds close the gap.

I doubt this gets fixed, since changing the order the game applies abilities in is probably not an easy change.  A lot of players have noticed buffs landing on the wrong cards and been confused by it, so I wanted to write down how it actually works and put everyone on a level playing field.

---

## Notable Picks

:card[2023] is the star of the show here, and players will recognise the shape of :card[550].  So this is a good opportunity for players without :card[550] to feel a bit caught up, but very likely you end up running both.  Swapping :card[550] for :card[2023] on both :card[1721]s trades 50% ATK speed for 50% DMG and a bit more time, and on its face that is not a great trade.  50% ATK speed is around 25% ATK damage, and maybe 12.5% overall if we assume a 50-50 split which will be team dependent.  50% DMG sounds bigger, but top carries already stack a lot of DMG% from :card[1650], :card[1720] and the rest, and DMG adds to that pile instead of multiplying it, so it ends up worth less than the ATK speed it replaces.  The time is what makes up for it.  Keep a :card[550] elsewhere on the team and you go from 20% to 40% more battle time, which adds ATK damage AND more skill orbs, so this is likely a very good trade.  I think you will see :card[1721] + :card[550] teams transitioning to :card[2023] for a modest gain, which will probably take teams to 80M.  **The star of the event** — swaps in for :card[550] on :card[1721] teams; 50% DMG is worth less than the ATK speed it replaces, but the extra battle time more than makes up for it.

*Update:* LJS, featured banner Dec 31–Jan 3 with a 140 mochi exchange copy, so grab the mochi copy at the very least.

:card[2021] is a great support, maybe overall or LJS.  She's Phantasma, but neither buff cares about attribute, so she can run in any team, not just Phantasma.  She provides both 25% crit damage to the 2 highest ATK allies which is a great reserve and 40% DMG in the final wave is pretty good.  That beats :card[739] for a reserve, and similar value to :card[1918] who probably wins in most multi wave battles.  In world boss she beats out :card[1918].  She makes plenty of top teams, but not the top Hikoboshi teams, because those teams already stack DMG% very high, with :card[1650] and :card[1129] both common, so another 40% DMG adds less.  For players without as much DMG% she is more competitive.  She doesn't fit Divina teams as well because :card[1578] already carries that reserve slot, but she fits Phantasma teams better, especially if they don't have :card[1051].  She's a very solid filler, or builder for midgame players.  For Anima, see :card[2011] below.  **Solid support, great for midgame** — fits any team; not best in slot for Divina, but competitive for Phantasma or Anima, beating :card[739] as a reserve and edging :card[1918] in world boss.

*Update:* Not ranking or LJS as I guessed, she's standard gacha with a featured banner Jan 3–10, so there's no mochi copy.  The banner starts as the event ends, and as a standard gacha card she'll be around for a while, so there's no rush.

:card[2011] is from the standard gacha and is a good Anima healer or reserve.  45% damage to the top two Anima allies is good and there aren't a lot of cards shaped like that plus 10% crit rate per wave.  You could also run :card[1784] and get similar value across 3-4 waves, but that early boost is nice, and in 5 waves the speed early probably outweighs the minor differences.  She also adds reserve options for Anima which is hurting for more solid support cards, and should improve a lot of Anima teams.  I struggle to recommend pulling more than one copy because she is standard gacha, but if you are set on playing Anima she is probably worth grabbing at least one of for the option.  For world boss she is neck and neck with :card[2021], and they also work well together, with the best Anima teams likely wanting to run both, although this also speaks to the lack of strong Anima specific support options.  If you are set on playing Anima she is the better buy, but if you are more focused on world boss or aren't set on sticking to Anima, :card[2021] is the better choice.  **Grab one if you play Anima** — 45% DMG to the top 2 Anima and 10% crit rate per wave; standard gacha, so one copy is plenty.

:card[2022] is an interesting one.  She can't pair with herself, but she can pair with :card[1498], so there is an interesting shape of :card[2022], :card[1498], and helper :card[2022].  My guess is it ends up about even with her stand alone teams, though.  The pairing bonuses may not be enough to justify the slot over a strong buffer, especially with this event offering two in :card[2011] and :card[2021].  Luckily she doesn't need it.  As a stand alone 67% crit/60% crit damage attacker surrounded by buffers she holds up better than her kit suggests, and that makes her a truly interesting option for Anima teams.  Anima is in an awkward place where you want to run :card[1526] and :card[1529], with :card[1529] providing a decent chunk of your team buffs, and trying to combine her with those forced pairings puts too many cards in your team and makes it difficult to balance stats.  So she is more of an alternative to :card[1526] than a partner.  We haven't seen it in game yet, but her best shapes look competitive with :card[1526] teams without needing :card[1529], which makes her most interesting for Anima players missing that pairing.  That still leaves Anima behind the top Divina and Phantasma teams, just by less than before.  Oddly enough she is also a decent 3rd attacker flex outside of Anima.  Other attributes have better 3rd attacker options, so she isn't someone to build around there, but she can fill the slot without much loss, which is not something I expected from an Anima melee.  Whether you run her stand alone or paired, fully building her could mean buying up to 15 copies of cards, which is extremely expensive in the short term for a team that is roughly as good as other options, so she is more likely a build over time.  The upside is a future Five Swords under Heaven partner.  If she is this strong with half her kit locked, unlocking the rest could in theory make her a top world boss contender.  I wouldn't count on it though, since she is the first Five Swords card strong enough to stand alone.  The mochi copy is still worth buying.  **Mochi copy** — a competitive Anima carry and 3rd attacker flex; hard to run alongside :card[1526], so best for Anima players without the :card[1526] pairing; don't count on a future Five Swords partner.

*Update:* LJS as expected, featured banner Dec 27–31 with a 140 mochi exchange copy, so nothing changes here.

---

## 5★ Cards

:card[2010] is another 20% crit Phantasma buffer, joining :card[1916] and :card[1669].  They're similar enough that I'd recommend just one.  You can run two to push crit toward the cap, but that costs a slot that could be adding other stats, and with diminishing returns it may not work out, so it mostly comes down to which one fits you best.

| Card | Crit Rate | Extra | Skill | Best for |
|---|---|---|---|---|
| :card[2010] | 20% | 10% DMG to all Phantasma each wave | 1 target (dispel) | most reliable DMG buff |
| :card[1916] | 20% | 15% DMG to 2 random Phantasma each wave | 2 target with damage amp | the damage amp |
| :card[1669] | 25%, final wave | 15% skill DMG to all Phantasma each wave | AoE | world boss reserve |

:card[1669] is the best world boss reserve and is coming to auction soon.  She's also a decent wave clearer, though her crit only lands in the final wave there.  :card[1916]'s buff is random, but the damage amp is useful and her damage is still competitive with :card[2010] even on a single target.  Combining them doesn't really pay, since their extra abilities are a bit too weak.  :card[2010] might have been a notable pick on her own, and she can sit on the field next to a reserve :card[1669], so grab the mochi copy.  She's likely a LJS card.  **Grab the mochi copy** — another 20% crit Phantasma buffer; one is usually enough, but she can sit on the field next to a reserve :card[1669].

*Update:* Not LJS, she's the overall ranking reward, 5 copies for top 40 down to 1 copy for top 400, so there's no mochi copy.  She's a solid reward, so grab your copies.

:card[2014] is a pretty decent support/wave clearer but she struggles to find a specific niche and does a little bit of everything.  But none of the pieces here are all that bad.  40% crit is nice for damage, 20% drop is nice for farming but not required anywhere, and the 3 target freeze skill is useful similar to :card[2248] for wave clearing but she needs external damage or progressive skill damage sources.  I don't think this is a card you reach for, but if you get a copy it's not bad.  **Not bad if you get a copy** — 40% crit, drop rate and a 3 target freeze, but no clear niche.

*Update:* She's the half ranking reward, 2 copies for top 70 in either half and 1 copy down to top 210, plus 1 copy for top 40 overall, so you'll likely get a copy if you rank.

:card[2015] looks like the tower drop, and is pretty mediocre.  :card[738] is the default choice for a cheap Phantasma tank and is still the better choice here, so you may be better off selling her to buy :card[738].  The burn and 3 target skill is ok for wave clearing if you are struggling but burn damage is too low to otherwise be significant.  Her skill also carries a damage amp, but her own damage still isn't very good, so it doesn't change much.  **Sell for :card[738]** — :card[738] is still the better cheap Phantasma tank; the burn and damage amp don't make up for low damage.

*Update:* Tower drop as expected, floors 80, 100, 150, 175 and 200.

:card[2017] also looks like a half or maybe tower card.  She throws around some CC, but her skill is single target, so it's ok as filler CC as long as you line her up with the dangerous targets, and the 25% chance to freeze all foes at the start of each wave is too inconsistent to be worth much.  Until :card[2248] comes to auction, :card[1399] is probably the best Divina ranged CC option available now, with CC on an AoE skill, or :card[1402] for more AoE damage with some defense from her ability 2, but less direct CC.  She's a filler for players who need CC to survive early waves, not much else.  **Cheap filler** — single target CC you'll need to line up; :card[1399] is the better Divina ranged CC option in auction for now.

*Update:* Not half or tower, she's the monthly exchange card at 65 mochi, open Jan 1 to Feb 28.  That's a cheap price for filler CC if you need it, but nothing changes here.

---

## 4★ and 3★ Cards

Like most of these, buy them for the helper ability, not for the card.

*Update:* The helpers are :card[2009], :card[2012] and :card[2024], up to 5 copies each in the exchange for 35 mochi.  :card[2013], :card[2018] and :card[2020] are tower and ranking drops.

:card[2009] gives 38% crit damage to her skill targets, so she's ok on a buffer whose skill hits your attackers.  A decent pickup for new players, but not one most players will need.

:card[2012] gives 8% DMG at the start of each wave, which beats similar 4★s like :card[584] at 4% and :card[665] at 5%.  It's ok for endless mode, or as a filler in multi wave battles for newer players.

:card[2013], :card[2018], :card[2024] and :card[2020] are not notable.

---

## TL;DR

Notable Picks:
- :card[2023] — **The star of the event** — swaps in for :card[550] on :card[1721] teams; 50% DMG is worth less than the ATK speed it replaces, but the extra battle time more than makes up for it.
- :card[2021] — **Solid support, great for midgame** — fits any team; not best in slot for Divina, but competitive for Phantasma or Anima, beating :card[739] as a reserve and edging :card[1918] in world boss.
- :card[2011] — **Grab one if you play Anima** — 45% DMG to the top 2 Anima and 10% crit rate per wave; standard gacha, so one copy is plenty.
- :card[2022] — **Mochi copy** — a competitive Anima carry and 3rd attacker flex; hard to run alongside :card[1526], so best for Anima players without the :card[1526] pairing; don't count on a future Five Swords partner.

5★ Cards:
- :card[2010] — **Overall ranking reward, grab your copies** — another 20% crit Phantasma buffer; one is usually enough, but she can sit on the field next to a reserve :card[1669].
- :card[2014] — **Not bad, half ranking reward** — 40% crit, drop rate and a 3 target freeze, but no clear niche.
- :card[2015] — **Sell for :card[738]** — :card[738] is still the better cheap Phantasma tank; the burn and damage amp don't make up for low damage.
- :card[2017] — **Cheap filler from the monthly exchange** — single target CC you'll need to line up; :card[1399] is the better Divina ranged CC option in auction for now.

4★ and 3★ Cards:
- :card[2009] — **Ok for new players** — 38% crit damage to skill targets, best on a buffer
- :card[2012] — **Endless or multi wave filler** — 8% DMG per wave beats :card[584] and :card[665]
- :card[2013], :card[2018], :card[2024], :card[2020] — **Not notable**

---

*A note on recommendations: Play how you like! If you want a card, go for it. My recommendations highlight cards I see as standouts - ones unlikely to be replaced for some time - while being mindful of cost. The game is fairly generous, so you can pick up cards that aren't super strong and still have resources for the next event. Don't hesitate to buy a card you like!*

</div>
