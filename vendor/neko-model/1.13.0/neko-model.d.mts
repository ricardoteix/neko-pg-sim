/**
 * Applies a single diagnostic quick-fix directly to the AST.
 */
export declare function applyConceptualDiagnosticFix(ast: ChenAST, diagnostic: ConceptualDiagnostic): ChenAST;

export declare interface Attribute {
    id: string;
    isKey: boolean;
    isWeakKey: boolean;
    isMultivalued: boolean;
    isDerived: boolean;
    isComposite: boolean;
    children: Attribute[];
    offset: [number, number] | null;
    style: StyleOverride | null;
    pos?: {
        x: number;
        y: number;
    } | null;
}

/** Whether `from ..> to` is new, starts at a table or view, ends at a view, and closes no cycle. */
export declare function canLinkViewDependency(ast: LogicalAST, from: string, to: string): boolean;

export declare type CanonicalConceptualNotation = "chen" | "heuser";

export declare interface ChenAST {
    config: DiagramConfig;
    entities: Entity[];
    relationships: Relationship[];
    specializations: Specialization[];
    connections: Connection[];
    notes?: DiagramNote[];
}

export declare interface ConceptualConversionSummary {
    from: CanonicalConceptualNotation;
    to: CanonicalConceptualNotation;
    relationshipConnections: number;
    doubleLineConnections: number;
    cardinalitiesToConvert: number;
    attributeCount: number;
    weakEntityCount: number;
    identifyingRelationshipCount: number;
    specializationCount: number;
}

export declare interface ConceptualDiagnostic {
    id: string;
    code: ConceptualLintCode;
    severity: ConceptualLintSeverity;
    message: string;
    target: ConceptualDiagnosticTarget;
    params?: Record<string, string | number>;
    fixAction: ConceptualLintFixAction;
}

export declare type ConceptualDiagnosticTarget = {
    kind: "diagram";
} | {
    kind: "connection";
    from: string;
    to: string;
    connectionIndex: number;
};

export declare type ConceptualLintCode = "DOUBLE_LINE_IN_HEUSER" | "SIMPLE_CARD_IN_HEUSER" | "MINMAX_IN_CHEN" | "CONTRADICTORY_MIN_TOTAL" | "MIXED_NOTATIONS" | "IMPLICIT_NOTATION_MISMATCH";

export declare type ConceptualLintFixAction = "convert-edge-to-heuser" | "convert-edge-to-chen" | "set-notation-heuser" | "normalize-all";

export declare type ConceptualLintSeverity = "error" | "warning";

export declare type ConceptualNotation = "chen" | "heuser" | "minmax";

export declare interface Connection {
    from: string;
    to: string;
    cardinality: string | null;
    participation: "partial" | "total";
    role: string | null;
    labelOffset: [number, number] | null;
    style: {
        stroke?: string;
        strokeWidth?: number;
    } | null;
    dir?: "left" | "right" | "up" | "down" | null;
}

export declare interface ConversionOptions {
    specializationStrategy?: SpecializationStrategy;
    includeDerived?: boolean;
    notation?: LogicalNotation;
    lang?: "pt-br" | "en";
}

export declare interface ConversionResult {
    ast: LogicalAST;
    summary: ConversionSummary;
}

export declare interface ConversionSummary {
    totalTables: number;
    entityTablesCount: number;
    weakTablesCount: number;
    associativeTablesCount: number;
    multivaluedTablesCount: number;
    relationsCount: number;
    omittedDerivedCount: number;
    specializationsCount: number;
    notes: string[];
}

/**
 * Converts a Conceptual `ChenAST` explicitly between Classic Peter Chen (`1` / `N` + `--`/`==`)
 * and Carlos Alberto Heuser / brModelo (`(0,1)`, `(1,1)`, `(0,N)`, `(1,N)` on single lines `--`).
 *
 * Accepts `"heuser"`, `"minmax"` (alias for `"heuser"`), or `"chen"`.
 *
 * In binary look-across relationships (Heuser / brModelo style):
 *   Chen:   Cliente --1-- <Realiza> ==N== Pedido
 *   Heuser: Cliente --(1,1)-- <Realiza> --(0,N)-- Pedido
 */
export declare function convertConceptualNotation(ast: ChenAST, target: ConceptualNotation): ChenAST;

/**
 * Converts a Conceptual Chen ER AST into a Relational Logical ER AST using
 * classical ER-to-Relational mapping rules (Elmasri & Navathe / Heuser).
 */
export declare function convertConceptualToLogical(chenAst: ChenAST, options?: ConversionOptions): ConversionResult;

export declare const DEFAULT_NOTE_FILL = "#fef9c3";

/**
 * Detects whether a DSL code string describes a Conceptual (Chen) or Logical (Relational) diagram.
 */
export declare function detectDiagramKind(code: string): DiagramKind;

export declare interface DiagramConfig {
    title?: string;
    theme?: "default" | "dark" | "forest" | "neutral";
    layout?: "default" | "force";
    attribute_layout?: "default" | "zigzag" | "classic" | "manual";
    notation?: ConceptualNotation;
    [key: string]: any;
}

export declare type DiagramKind = "conceptual" | "logical";

export declare interface DiagramNote {
    id: string;
    text: string;
    pos?: {
        x: number;
        y: number;
    } | null;
    style?: StyleOverride | null;
}

export declare interface Entity {
    id: string;
    isWeak: boolean;
    attributes: Attribute[];
    offset: [number, number] | null;
    style: StyleOverride | null;
    pos?: {
        x: number;
        y: number;
    } | null;
}

/**
 * Extracts the upper-bound cardinality token (`1`, `N`, `M`, or numeric bound) from a Chen or `(min, max)` label.
 */
export declare function extractMaxCardinality(card: string | null | undefined): string;

/**
 * Formats a `(min, max)` pair as a canonical parenthesized cardinality label.
 */
export declare function formatMinMaxCardinality(min: number, max: string): string;

/**
 * Generates executable SQL DDL (`CREATE TABLE` and `CREATE VIEW`) from a LogicalAST.
 */
export declare function generateSQL(ast: LogicalAST, options?: SqlGenerateOptions): string;

/**
 * Returns the list of most common column data types for a given SQL dialect.
 */
export declare function getSqlTypesForDialect(dialect?: SqlDialect): readonly string[];

/** Lists the columns a view can import from its linked sources, grouped by source. */
export declare function getViewImportCandidates(ast: LogicalAST, view: LogicalView): Array<{
    source: ViewSource;
    columns: ViewImportCandidate[];
}>;

/** Tables and upstream views linked to a view with `..>`, in link order and without repeats. */
export declare function getViewSources(ast: LogicalAST, viewId: string): ViewSource[];

/** Adds the picked source columns to the view, skipping the ones it already has. */
export declare function importViewColumns(ast: LogicalAST, view: LogicalView, picks: Array<{
    sourceId: string;
    column: string;
}>): number;

/**
 * Heuristically infers a practical SQL data type from an attribute name and key role.
 */
export declare function inferSqlType(attrName: string, isKey?: boolean): string;

/**
 * Returns true if the given conceptual notation selects the Carlos Alberto Heuser (brModelo) school.
 */
export declare function isHeuserNotation(notation?: string | null): boolean;

export declare function layoutDiagram(ast: ChenAST, options?: LayoutOptions): PositionedGraph;

/**
 * Computes layout coordinates for all tables, views, and edge anchor points in a LogicalAST.
 */
export declare function layoutLogicalDiagram(ast: LogicalAST): PositionedLogicalGraph;

export declare interface LayoutOptions {
    layout?: "default" | "force";
    attributeRadius?: number;
    attributeSpacing?: number;
    attribute_layout?: "default" | "zigzag" | "classic" | "manual";
    conceptualNotation?: ConceptualNotation;
}

export declare interface LogicalAST {
    kind: "logical";
    config: LogicalConfig;
    tables: LogicalTable[];
    views?: LogicalView[];
    relations: LogicalRelation[];
    viewDependencies?: LogicalViewDependency[];
    notes?: DiagramNote[];
    noteLinks?: LogicalNoteLink[];
}

export declare type LogicalCardinality = "1" | "0..1" | "1..N" | "0..N";

export declare interface LogicalColumn {
    name: string;
    dataType: string;
    isPk: boolean;
    isFk: boolean;
    isNotNull: boolean;
    isUnique: boolean;
    references?: {
        table: string;
        column?: string;
    } | null;
}

export declare interface LogicalConfig {
    title?: string;
    theme?: "default" | "dark" | "forest" | "neutral";
    notation?: LogicalNotation;
    dialect?: SqlDialect;
    [key: string]: any;
}

export declare type LogicalNotation = "crowsfoot" | "numeric" | "both";

export declare interface LogicalNoteLink {
    id: string;
    from: string;
    to: string;
}

export declare interface LogicalRelation {
    id: string;
    from: string;
    to: string;
    fromColumn?: string | null;
    toColumn?: string | null;
    fromCard: LogicalCardinality;
    toCard: LogicalCardinality;
    identifying: boolean;
    label?: string | null;
    style?: {
        stroke?: string;
        strokeWidth?: number;
    } | null;
}

export declare interface LogicalRenderOptions {
    title?: string;
    theme?: "default" | "dark" | "forest" | "neutral";
    notation?: LogicalNotation;
    interactive?: boolean;
}

export declare interface LogicalTable {
    id: string;
    columns: LogicalColumn[];
    pos?: {
        x: number;
        y: number;
    } | null;
    style?: StyleOverride | null;
}

export declare interface LogicalView {
    id: string;
    columns: LogicalViewColumn[];
    materialized?: boolean;
    query?: string | null;
    pos?: {
        x: number;
        y: number;
    } | null;
    style?: StyleOverride | null;
}

export declare interface LogicalViewColumn {
    name: string;
    dataType: string;
}

export declare interface LogicalViewDependency {
    id: string;
    from: string;
    to: string;
}

/**
 * Normalizes the entire conceptual AST cleanly to its active school (or `"heuser"` if implicit with min-max),
 * resolving all hybrid diagnostics in one step.
 */
export declare function normalizeConceptualDiagram(ast: ChenAST): ChenAST;

/**
 * Normalizes any conceptual notation alias (`heuser`, `minmax`, `brmodelo`, `chen`, `classic`)
 * to its canonical school identifier (`"heuser"` or `"chen"`).
 */
export declare function normalizeConceptualNotation(notation?: string | null): CanonicalConceptualNotation;

export declare interface ParsedMinMax {
    min: number;
    max: string;
}

export declare function parseDSL(code: string): ChenAST;

/**
 * Parses a Logical ER DSL string into a structured LogicalAST.
 */
export declare function parseLogicalDSL(input: string): LogicalAST;

/**
 * Parses a parenthesized `(min, max)` cardinality string such as `(0,1)`, `(1,1)`, `(0,N)`, `(1,n)`, `(1,5)`.
 * Returns `null` if the string is not in `(min, max)` format.
 */
export declare function parseMinMaxCardinality(card: string | null | undefined): ParsedMinMax | null;

export declare interface PositionedEdge {
    from: string;
    to: string;
    points: {
        x: number;
        y: number;
    }[];
    cardinality: string | null;
    participation: "partial" | "total";
    role: string | null;
    labelOffset: [number, number] | null;
    style: {
        stroke?: string;
        strokeWidth?: number;
    } | null;
}

export declare interface PositionedGraph {
    minX?: number;
    minY?: number;
    width: number;
    height: number;
    nodes: Map<string, PositionedNode>;
    edges: PositionedEdge[];
}

export declare interface PositionedLogicalGraph {
    minX: number;
    minY: number;
    width: number;
    height: number;
    tables: Map<string, PositionedLogicalTable>;
    views?: Map<string, PositionedLogicalView>;
    relations: PositionedLogicalRelation[];
    viewDependencies?: PositionedLogicalViewDependency[];
    notes?: Map<string, PositionedLogicalNote>;
    noteLinks?: PositionedLogicalNoteLink[];
}

export declare interface PositionedLogicalNote {
    id: string;
    x: number;
    y: number;
    width: number;
    height: number;
    text: string;
    style?: StyleOverride | null;
}

export declare interface PositionedLogicalNoteLink {
    id: string;
    from: string;
    to: string;
    startPoint: {
        x: number;
        y: number;
    };
    endPoint: {
        x: number;
        y: number;
    };
}

export declare interface PositionedLogicalRelation {
    id: string;
    from: string;
    to: string;
    fromColumn?: string | null;
    toColumn?: string | null;
    fromCard: LogicalCardinality;
    toCard: LogicalCardinality;
    identifying: boolean;
    label?: string | null;
    style?: {
        stroke?: string;
        strokeWidth?: number;
    } | null;
    startPoint: {
        x: number;
        y: number;
        side: "left" | "right" | "top" | "bottom";
    };
    endPoint: {
        x: number;
        y: number;
        side: "left" | "right" | "top" | "bottom";
    };
}

export declare interface PositionedLogicalTable {
    id: string;
    x: number;
    y: number;
    width: number;
    height: number;
    headerHeight: number;
    rowHeight: number;
    columns: LogicalColumn[];
    style?: StyleOverride | null;
}

export declare interface PositionedLogicalView {
    id: string;
    x: number;
    y: number;
    width: number;
    height: number;
    headerHeight: number;
    rowHeight: number;
    columns: LogicalViewColumn[];
    materialized: boolean;
    query?: string | null;
    style?: StyleOverride | null;
}

export declare interface PositionedLogicalViewDependency {
    id: string;
    from: string;
    to: string;
    startPoint: {
        x: number;
        y: number;
        side: "left" | "right" | "top" | "bottom";
    };
    endPoint: {
        x: number;
        y: number;
        side: "left" | "right" | "top" | "bottom";
    };
}

export declare interface PositionedNode {
    id: string;
    type: "entity" | "weak_entity" | "relationship" | "identifying_relationship" | "specialization" | "attribute" | "note";
    x: number;
    y: number;
    width: number;
    height: number;
    label: string;
    offset: [number, number] | null;
    style: StyleOverride | null;
    parent?: string;
    attributeType?: "regular" | "key" | "weak_key" | "multivalued" | "derived";
    specializationType?: "disjoint" | "overlapping";
    participation?: "partial" | "total";
    noteText?: string;
}

export declare interface Relationship {
    id: string;
    isIdentifying: boolean;
    attributes: Attribute[];
    offset: [number, number] | null;
    style: StyleOverride | null;
    pos?: {
        x: number;
        y: number;
    } | null;
}

/** Removes view dependencies and note links attached to a deleted node. */
export declare function removeLinkedNode(ast: LogicalAST, id: string): void;

/** Points view dependencies and note links at the new ID of a renamed table or view. */
export declare function renameLinkedNode(ast: LogicalAST, oldId: string, newId: string): void;

/**
 * Parses, lays out, and renders a Chen ER or Logical ER diagram DSL string into an SVG string.
 * @param code The diagram DSL string (`chenER` or `logicalER` / `modeloLogico`).
 * @param options Combined options for layout and rendering overrides.
 * @returns The generated SVG document as a string.
 */
export declare function render(code: string, options?: LayoutOptions & RenderOptions & {
    notation?: LogicalNotation;
}): string;

export declare function renderLogicalRelationInner(rel: PositionedLogicalRelation, notation: LogicalNotation): string;

/**
 * Renders a PositionedLogicalGraph into a standalone SVG string.
 */
export declare function renderLogicalSVG(graph: PositionedLogicalGraph, options?: LogicalRenderOptions): string;

/** Inner markup of a `Source ..> View` arrow; also used to redraw it while dragging. */
export declare function renderLogicalViewDependencyInner(dep: PositionedLogicalViewDependency): string;

export declare interface RenderOptions {
    title?: string;
    theme?: "default" | "dark" | "forest" | "neutral";
    conceptualNotation?: ConceptualNotation;
    lang?: "pt-br" | "en";
    interactive?: boolean;
}

export declare function renderSVG(graph: PositionedGraph, options?: RenderOptions): string;

/**
 * Finds which source column a view column stands for: the first source with that exact
 * name, otherwise a `<column>_<source>` name created by the import.
 */
export declare function resolveViewColumn(name: string, sources: ViewSource[]): {
    sourceId: string;
    column: string;
} | null;

/**
 * Converts a human-readable diagram title (e.g. "Sistema de Gestão — Clínica")
 * into a clean, portable ASCII filename slug ("sistema-de-gestao-clinica").
 */
export declare function slugifyDiagramTitle(title?: string | null, fallback?: string): string;

export declare interface Specialization {
    id: string;
    type: "disjoint" | "overlapping";
    participation: "partial" | "total";
    superclass: string;
    subclasses: string[];
    pos?: {
        x: number;
        y: number;
    } | null;
}

export declare type SpecializationStrategy = "super-and-sub" | "single-table" | "table-per-subclass";

export declare const SQL_TYPES_BY_DIALECT: Record<SqlDialect, readonly string[]>;

export declare type SqlDialect = "postgresql" | "mysql" | "sqlite";

export declare interface SqlGenerateOptions {
    dialect?: SqlDialect;
    includeIfNotExists?: boolean;
    includeDropTables?: boolean;
    onDelete?: SqlOnDeleteAction;
}

export declare type SqlOnDeleteAction = "NO ACTION" | "RESTRICT" | "CASCADE" | "SET NULL";

export declare function stringifyAST(ast: ChenAST): string;

/**
 * Serializes a LogicalAST back into clean, formatted Logical ER DSL code.
 */
export declare function stringifyLogicalAST(ast: LogicalAST): string;

export declare interface StyleOverride {
    fill?: string;
    stroke?: string;
    text?: string;
    strokeWidth?: number;
}

/**
 * Produces a concrete summary of every visual and structural change that will happen
 * when converting a Conceptual `ChenAST` to the target modeling school (`"heuser"` or `"chen"`).
 */
export declare function summarizeConceptualConversion(ast: ChenAST, target: ConceptualNotation): ConceptualConversionSummary;

/** Auto-increment belongs to the table; the projected value is a plain integer. */
export declare function toProjectedType(dataType: string): string;

/**
 * Validates a Conceptual `ChenAST` against the active modeling school (`heuser` vs `chen`)
 * to prevent accidental hybrid or contradictory diagrams.
 *
 * Non-blocking: always returns diagnostics without throwing so live editing stays smooth.
 */
export declare function validateConceptualDiagram(ast: ChenAST): ConceptualDiagnostic[];

export declare interface ViewImportCandidate {
    name: string;
    dataType: string;
    /** Name the column gets in the view. */
    importName: string;
    alreadyImported: boolean;
}

export declare interface ViewSource {
    id: string;
    kind: "table" | "view";
    columns: LogicalViewColumn[];
}

export { }


declare global {
    interface Window {
        __NEKO_CONVERT_RESULT__?: NekoConvertGlobalResult;
    }
}

