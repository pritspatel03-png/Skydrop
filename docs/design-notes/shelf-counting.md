# Design note: counting stock from a shelf photo (S8-RS-01)

Status: draft, not yet reviewed by the team.

**Problem.** Hub staff count shelves by hand. A photo that suggests a count would shorten stock checks and catch drift between the database and the shelf. It only suggests: a person confirms, and every change still writes `inventory_movements`.

**Data and licences.** SKU-110K (dense retail shelves) is licensed for non-commercial use, so it can train a student prototype but nothing we would sell. For anything beyond that we need our own photos: about 500 shelf images across two hubs, boxes and strips, different lighting, labelled by us. No photos with people or patient names.

**Model.** RT-DETR (Apache 2.0). Not Ultralytics YOLO: it is AGPL, which would force our server code to be published. Stage 1 detects boxes; stage 2 matches each crop to the products expected on that shelf (image embeddings), which is far easier than recognising any product.

**Baseline.** The current database count, and a person counting. The model must beat "trust the database" at finding shelves that are wrong.

**Demo.** Photograph one shelf, show boxes and counts beside the database figure, highlight differences, staff accepts or corrects.

**Measure.** Count error per shelf, share of shelves exactly right, seconds saved against hand counting.

**Risks.** Items hidden behind the front row cannot be seen (the biggest limit: report "at least N"). Look-alike strengths of one medicine (40 mg vs 80 mg). Glare on foil. Labelling effort is probably larger than the modelling.

**Recommendation.** Not next. Try it only for front-facing boxed essentials, after a one-day test with 50 labelled photos shows that occlusion is tolerable.
