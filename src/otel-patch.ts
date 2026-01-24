import { trace } from '@opentelemetry/api'

if (!(trace as any).getSpanContext) {
  ;(trace as any).getSpanContext = () => undefined
}
