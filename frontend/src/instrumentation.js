import { resourceFromAttributes } from "@opentelemetry/resources";
import { ATTR_SERVICE_NAME } from "@opentelemetry/semantic-conventions";
import { WebTracerProvider } from "@opentelemetry/sdk-trace-web";
import { BatchSpanProcessor } from "@opentelemetry/sdk-trace-base";
import { OTLPTraceExporter } from "@opentelemetry/exporter-trace-otlp-http";
import { ZoneContextManager } from "@opentelemetry/context-zone";
import {
  CompositePropagator,
  W3CBaggagePropagator,
  W3CTraceContextPropagator,
} from "@opentelemetry/core";

const resource = resourceFromAttributes({
  [ATTR_SERVICE_NAME]: "frontend.web.prod",
});

const exporter = new OTLPTraceExporter({
  url: "/v1/traces",
});
const processor = new BatchSpanProcessor(exporter);

const contextManager = new ZoneContextManager();

const provider = new WebTracerProvider({
  resource: resource,
  spanProcessors: [processor],
});

provider.register({
  contextManager,
  propagator: new CompositePropagator({
    propagators: [new W3CBaggagePropagator(), new W3CTraceContextPropagator()],
  }),
});

