# Bot source by version

Each part changes a built `server.jar` and stops if a line it edits is not found exactly once. The source JAR is only read. Apply the parts in this order, starting from V12.9.

| Order | Folder | Version | Adds |
| --- | --- | --- | --- |
| Included in V12.9 | [Integration](Integration) | 1.6 | Individual decisions, learning, history and money safeguards |
| 1 | [Market](Market) | with 1.7 | Off-screen workers, finite customer money and settled prices |
| 2 | [Realism](Realism) | 1.7 | Everyday conversation, dream items, reactions and habits |
| 3 | [Wording](Wording) | with 1.7 | Trade talk in players' words |
| 4 | [Society](Society) | 1.8 | Gossip, memories, clans, money habits and shared activities |

```sh
python -B Market/build.py V12.9/server.jar step1.jar
python -B Realism/build.py step1.jar step2.jar
python -B Wording/build.py step2.jar step3.jar
python -B Society/build.py step3.jar step4.jar
```

The game build adds its own fixes between steps 3 and 4 and the 2009 prices after step 4, so `step4.jar` is not the released server. [Current](../Current) holds the scripts from the full build. [Lab](Lab) runs live scenarios in a disposable server.
