# SkyDrop dev targets. Windows without `make`: run the command shown under each target.

.PHONY: up down logs migrate seed test demo-build-dump demo-reset demo-verify osrm-build

up:            ## docker compose up -d --build
	docker compose up -d --build

down:          ## docker compose down
	docker compose down

logs:          ## docker compose logs -f
	docker compose logs -f

migrate:       ## docker compose exec api npx prisma migrate deploy
	docker compose exec api npx prisma migrate deploy

seed:
	npm run seed -w services/api

test:          ## npm test across workspaces + python tests
	npm test --workspaces --if-present

demo-build-dump: ## bash scripts/demo/build-dump.sh (rebuild the fixed demo dump)
	npm run demo:build-dump

demo-reset:    ## restore skydrop_demo from the fixed dump (fast, < 60s)
	npm run demo:reset

demo-verify:   ## reset twice and check timing + identical insights
	npm run demo:verify

osrm-build:    ## bash data/scripts/osrm_prepare.sh (build Ahmedabad routing graph)
	bash data/scripts/osrm_prepare.sh
