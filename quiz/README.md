# Orbitly quiz

Open start.cmd on this Windows checkout and visit http://127.0.0.1:3000. No account is needed. Stop with Ctrl+C. From another checkout use Node.js 24 and run node server.js inside quiz. Run node --test for tests. This PC also has .\runtime\node.exe.

## Hosting and simulator links

The local preview listens on loopback. For public access serve only the contents of public/ on a static host. No API or database is needed. Keep data/ private. Older account databases are ignored by Git and unused by this version.

Link to ./?planet=Mars from the quiz URL, replacing Mars with any planet name. For example http://127.0.0.1:3000/?planet=Mars opens the Mars lesson. Use the same hostname and port consistently to retain progress.

## Learning

Choose Finish lesson or complete an optional five-question quiz to earn one point for a planet once per streak. The Sun is a separate bonus lesson and does not affect the streak. Repeating a planet keeps the streak active. The maximum is eight. One missed local calendar day resets only the streak. After reset all planets can count again. The five-question practice round earns stars but does not affect the streak.

Progress, the current round, display preferences and custom clues are stored in the browser profile for this site. Visitors sharing a browser profile share progress. Clearing site data removes it. No previous account data is imported.

Edit public/engine.js for the lesson templates and public/facts.js for the practice clues. Each lesson row holds a fact, a question, its answer and three alternatives. The source link in each lesson leads to the relevant NASA Science facts page. Personal practice clues can be edited in the practice section on the homepage.

## Planet comparisons

Edit public/compare.js for the three rankings and bar charts. The habitability percentage is an Orbitly classroom checklist. Each matching feature earns 20 points. Temperature danger uses the absolute difference from Earth's mean temperature. Orbital speed is in kilometres per second. Equal scores share a place.

Composition bars show approximate shares by mass. The gas giants and ice giants use paired models from the Ice Giants Pre-Decadal Study. Each chart links to its source. Existing unfinished quizzes keep their original questions and best scores are compared by fraction correct.
