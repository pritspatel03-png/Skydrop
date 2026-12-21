# Copilot eval (S7-ML-03)

**Not measured.** No language model was available on the machine where this was built
(Ollama not installed, no API key). The 20/25 target is therefore not yet shown.

Run it with the database seeded and the ML service connected to a model:

    cd services/api && npx tsx scripts/eval-copilot.ts

The 25 questions and their expected SQL are in `ml/eval/copilot.json`. The SQL guard
(blocked writes, other tables, unsafe functions) is tested in `services/ml/tests/test_copilot.py`
and does not depend on a model.
