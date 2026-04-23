import { resourceFromAttributes } from "@opentelemetry/resources";
import { ATTR_SERVICE_NAME } from "@opentelemetry/semantic-conventions";
import { WebTracerProvider } from "@opentelemetry/sdk-trace-web";
import { BatchSpanProcessor } from "@opentelemetry/sdk-trace-base";
import { OTLPTraceExporter } from "@opentelemetry/exporter-trace-otlp-http";
import {
    CompositePropagator,
    W3CBaggagePropagator,
    W3CTraceContextPropagator,
} from "@opentelemetry/core";
import { registerInstrumentations } from '@opentelemetry/instrumentation';
import { getWebAutoInstrumentations } from '@opentelemetry/auto-instrumentations-web';

const resource = resourceFromAttributes({
    [ATTR_SERVICE_NAME]: "todo.frontend.prod",
});

const exporter = new OTLPTraceExporter({
    url: "/v1/traces",
});

const processor = new BatchSpanProcessor(exporter);

const provider = new WebTracerProvider({
    resource: resource,
    spanProcessors: [processor],
});

provider.register({
    propagator: new CompositePropagator({
        propagators: [new W3CBaggagePropagator(), new W3CTraceContextPropagator()],
    }),

});

registerInstrumentations({
    tracerProvider: provider,
    instrumentations: [
        getWebAutoInstrumentations({
            '@opentelemetry/instrumentation-fetch': {
                propagateTraceHeaderCorsUrls: /.*/,
                clearTimingResources: true,
            },
        }),
    ],
});

