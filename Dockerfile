FROM node:24-alpine AS base
WORKDIR /app
COPY server.mjs game.mjs bank.mjs answers.mjs LICENSE.md ./
COPY public/ public/
USER node

FROM base AS test
COPY tests/ tests/
RUN node --check public/app.js && node --test tests/*.test.mjs && touch /tmp/tests-ok

FROM base AS runtime
COPY --from=test /tmp/tests-ok /tmp/tests-ok
ENV HOST=0.0.0.0 PORT=3187 NODE_ENV=production
EXPOSE 3187
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 CMD ["node","-e","fetch('http://127.0.0.1:3187/healthz').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]
CMD ["node", "server.mjs"]
