import type { IAudited } from "./audited";

export interface FlareRedactionRule {
  pattern: string;
}

export interface FlareRedactionRule$Request extends FlareRedactionRule {}

export interface FlareRedactionRule$View extends FlareRedactionRule, IAudited {}

export interface FlareRedactionTest {
  content: string;
}
