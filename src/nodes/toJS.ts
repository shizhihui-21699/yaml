import type { ToJSOptions } from '../options.ts'
import type { Node } from './types.ts'

/** A context used in `node.toJS()` implementations */
export class ToJSContext {
  anchors: Map<Node, { aliasCount: number; count: number; res: unknown }> =
    new Map()
  /** Cached anchor and alias nodes in the order they occur in the document */
  aliasResolveCache?: Node[]
  /**
   * Merge sources whose conversion is currently in progress. Used to detect
   * circular merge references (`&A { <<: *A }`) before they exhaust the stack.
   */
  merging: Set<Node> = new Set()
  mapAsMap: boolean
  mapKeyWarned = false
  maxAliasCount: number

  constructor(opt?: ToJSOptions) {
    this.mapAsMap = opt?.mapAsMap === true
    this.maxAliasCount = opt?.maxAliasCount ?? 100
  }

  setAnchor(node: Node, res: unknown): void {
    // Re-converting an anchor (e.g. as a merge source) must not reset the
    // alias count that has already been accumulated for it.
    const data = this.anchors.get(node)
    if (data) data.res = res
    else this.anchors.set(node, { aliasCount: 0, count: 1, res })
  }
}

/** A general-purpose JSON reviver function */
export function toJSON(key: unknown, value: any): any {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-call
  if (typeof value?.toJSON === 'function') value = value.toJSON(key)
  else if (typeof value === 'bigint') value = Number(value)
  return value
}
