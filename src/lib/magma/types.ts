export type Level = 1 | 2 | 3 | 4;

export type SourceKind = "MAGMA" | "MOCK";

export type ApiEnvelope<T> = {
  data: T;
  source: SourceKind;
  fetchedAt: string;
  note?: string;
};

export type ApiErrorBody = {
  code: string;
  message: string;
  field?: string;
};

export class ApiFailure extends Error {
  code: string;
  field?: string;
  status: number;

  constructor(code: string, message: string, status = 502, field?: string) {
    super(message);
    this.name = "ApiFailure";
    this.code = code;
    this.field = field;
    this.status = status;
  }
}

export type VolcanoSummary = {
  id: string;
  code: string;
  name: string;
  region: string;
  level: Level;
  status: string;
  lat: number;
  lng: number;
  distanceKm?: number;
  updatedAt?: string;
};

export type VolcanoDetail = VolcanoSummary & {
  var?: {
    noticenumber?: string;
    tanggal?: string;
    raw: string;
    plain: string;
  };
  recommendation?: string;
};

export type GlossaryItem = {
  term: string;
  definition: string;
  verified: boolean;
};

export type VenItem = {
  id: string;
  code: string;
  name: string;
  localDateTime: string;
  timeZone: string;
  level: Level;
  levelLabel: string;
  recommendation: string;
  label: string;
};
