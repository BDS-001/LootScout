.PHONY: install dev build format test chrome firefox release source

install:
	npm install

dev:
	npm run dev

build:
	npm run build

format:
	npm run format

test:
	npm test

build-%:
	npm run build:$*

chrome:
	npm run build:chrome

firefox:
	npm run build:firefox

release:
	npm run build:release

source:
	npm run build:source
