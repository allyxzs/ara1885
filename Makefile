.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara1885 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara1885 demo

grafico:
	./bin/ara1885 grafico > assets/grafico.svg

serve:
	./bin/ara1885 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara1885 grafico > /tmp/ara1885-grafico-check.svg
	diff assets/grafico.svg /tmp/ara1885-grafico-check.svg
	./bin/ara1885 demo > /dev/null
	./bin/ara1885 organize exemplo/fotos.json > /dev/null

clean:
	rm -rf target node_modules dist __pycache__ tools/__pycache__ bin/.ara1885-bin
	find . -name __pycache__ -type d -prune -exec rm -rf {} + 2>/dev/null || true
