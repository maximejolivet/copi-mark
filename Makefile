.PHONY: help install dev build lint typecheck check clean

help: ## Liste les cibles disponibles
	@grep -E '^[a-zA-Z_-]+:.*## ' $(MAKEFILE_LIST) | awk -F ':.*## ' '{printf "  %-12s %s\n", $$1, $$2}'

install: ## Installe les dépendances (package-lock.json)
	npm ci

dev: ## Lance le serveur de développement
	npm run dev

build: ## Produit le build de production
	npm run build

lint: ## Vérifie le code avec ESLint
	npm run lint

typecheck: ## Vérifie les types TypeScript
	npm run typecheck

check: lint typecheck build ## Lint, types et build, dans cet ordre

clean: ## Supprime les dossiers générés
	rm -rf .next out
