const { NodeTracerProvider } = require("@opentelemetry/sdk-trace-node");
const { BatchSpanProcessor } = require("@opentelemetry/sdk-trace-base");
const { resourceFromAttributes } = require("@opentelemetry/resources");
const {
    ATTR_SERVICE_NAME,
    ATTR_SERVICE_VERSION,
} = require("@opentelemetry/semantic-conventions");

const { registerInstrumentations } = require("@opentelemetry/instrumentation");
const { getNodeAutoInstrumentations } = require("@opentelemetry/auto-instrumentations-node");
const {
    OTLPTraceExporter,
} = require("@opentelemetry/exporter-trace-otlp-proto");

const exporter = new OTLPTraceExporter({
    url: "http://otel-collector.todo.svc.cluster.local:4318/v1/traces",
});

const provider = new NodeTracerProvider({
    resource: resourceFromAttributes({
        [ATTR_SERVICE_NAME]: "todo.backend.prod",
        [ATTR_SERVICE_VERSION]: "0.1.0",
    }),
    spanProcessors: [new BatchSpanProcessor(exporter)]
});

provider.register();

registerInstrumentations({
    instrumentations: [getNodeAutoInstrumentations()],
});

console.log("OpenTelemetry started");
