.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara985 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara985 demo

grafico:
	./bin/ara985 grafico assets/grafico.svg

serve:
	./bin/ara985 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara985 grafico /tmp/ara985-grafico-check.svg
	diff assets/grafico.svg /tmp/ara985-grafico-check.svg
	./bin/ara985 demo > /dev/null
	./bin/ara985 apurar exemplo/consulta.json > /dev/null

clean:
	rm -rf node_modules dist
