const DATE_PREFIX_PATTERN = /^\d{4}-\d{2}-\d{2}/;
const TIME_PREFIX_PATTERN = /^\d{2}:\d{2}(?::\d{2})?$/;

const VEHICLE_CANONICAL_TEXT_FIELDS = [
  'license_number',
  'insurance_company',
  'insurance_image_url',
  'inspection_certificate_number',
  'inspection_image_url',
];

const VEHICLE_CANONICAL_DATE_FIELDS = [
  'license_expiry_date',
  'inspection_date',
  'inspection_expiry_date',
  'insurance_start_date',
  'insurance_expiry_date',
];

const VEHICLE_CANONICAL_TIME_FIELDS = [
  'insurance_register_time',
  'insurance_expiry_time',
];

function hasOwn(source, key) {
  return Object.prototype.hasOwnProperty.call(source, key);
}

function normalizeNullableText(value, { uppercase = false } = {}) {
  if (value === undefined) return undefined;
  if (value === null) return null;

  const trimmed = String(value).trim();
  if (!trimmed) {
    return null;
  }

  return uppercase ? trimmed.toUpperCase() : trimmed;
}

export function normalizeVehicleDateValue(value) {
  if (value === undefined || value === null) {
    return '';
  }

  const raw = String(value).trim();
  if (!raw) {
    return '';
  }

  const datePrefix = raw.match(DATE_PREFIX_PATTERN);
  if (datePrefix) {
    return datePrefix[0];
  }

  return raw;
}

function normalizeNullableDate(value) {
  if (value === undefined) return undefined;
  if (value === null) return null;

  const normalized = normalizeVehicleDateValue(value);
  return normalized || null;
}

export function normalizeVehicleTimeValue(value) {
  if (value === undefined || value === null) {
    return '';
  }

  const raw = String(value).trim();
  if (!raw) {
    return '';
  }

  const match = raw.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
  if (!match) {
    return raw;
  }

  const hours = match[1].padStart(2, '0');
  const minutes = match[2];
  const seconds = match[3] ? match[3].padStart(2, '0') : '00';
  return `${hours}:${minutes}:${seconds}`;
}

function normalizeNullableTime(value) {
  if (value === undefined) return undefined;
  if (value === null) return null;

  const normalized = normalizeVehicleTimeValue(value);
  return normalized || null;
}

function normalizeCustomerId(value) {
  if (value === undefined) return undefined;
  if (value === null || value === '') return null;

  const trimmed = String(value).trim();
  if (!trimmed) {
    return null;
  }

  const numericValue = Number(trimmed);
  if (!Number.isNaN(numericValue)) {
    return numericValue;
  }

  return trimmed;
}

export function getVehicleModelName(vehicle) {
  return (
    vehicle?.model ||
    vehicle?.vehicle_model ||
    vehicle?.car_model ||
    vehicle?.model_name ||
    vehicle?.vehicle_type ||
    ''
  );
}

export function getVehicleCustomerName(vehicle) {
  return vehicle?.customer_name || vehicle?.customer?.name || null;
}

export function normalizeVehicleResponse(vehicle) {
  if (!vehicle || typeof vehicle !== 'object') {
    return vehicle;
  }

  return {
    ...vehicle,
    model: getVehicleModelName(vehicle) || null,
    customer_name: getVehicleCustomerName(vehicle),
    license_number: vehicle.license_number ?? null,
    license_expiry_date: vehicle.license_expiry_date ?? null,
    inspection_certificate_number: vehicle.inspection_certificate_number ?? null,
    inspection_date: vehicle.inspection_date ?? null,
    inspection_expiry_date: vehicle.inspection_expiry_date ?? null,
    inspection_image_url: vehicle.inspection_image_url ?? null,
    insurance_company: vehicle.insurance_company ?? null,
    insurance_start_date: vehicle.insurance_start_date ?? null,
    insurance_register_time: vehicle.insurance_register_time ?? null,
    insurance_expiry_date: vehicle.insurance_expiry_date ?? null,
    insurance_expiry_time: vehicle.insurance_expiry_time ?? null,
    insurance_image_url: vehicle.insurance_image_url ?? null,
  };
}

export function normalizeVehicleForm(vehicle) {
  return {
    license_plate: vehicle?.license_plate || '',
    model: getVehicleModelName(vehicle),
    image_url: vehicle?.image_url || '',
    license_number: vehicle?.license_number || '',
    license_expiry_date: normalizeVehicleDateValue(vehicle?.license_expiry_date),
    inspection_certificate_number: vehicle?.inspection_certificate_number || '',
    inspection_date: normalizeVehicleDateValue(vehicle?.inspection_date),
    inspection_expiry_date: normalizeVehicleDateValue(vehicle?.inspection_expiry_date),
    inspection_image_url: vehicle?.inspection_image_url || '',
    insurance_company: vehicle?.insurance_company || '',
    insurance_start_date: normalizeVehicleDateValue(vehicle?.insurance_start_date),
    insurance_register_time: normalizeVehicleTimeValue(vehicle?.insurance_register_time),
    insurance_expiry_date: normalizeVehicleDateValue(vehicle?.insurance_expiry_date),
    insurance_expiry_time: normalizeVehicleTimeValue(vehicle?.insurance_expiry_time),
    insurance_image_url: vehicle?.insurance_image_url || '',
  };
}

export function buildVehiclePayload(source = {}) {
  const payload = {};

  if (hasOwn(source, 'customer_id')) {
    payload.customer_id = normalizeCustomerId(source.customer_id);
  }

  if (hasOwn(source, 'license_plate')) {
    payload.license_plate = normalizeNullableText(source.license_plate, { uppercase: true });
  }

  if (hasOwn(source, 'model')) {
    payload.model = normalizeNullableText(source.model);
  }

  if (hasOwn(source, 'image_url')) {
    payload.image_url = normalizeNullableText(source.image_url);
  }

  VEHICLE_CANONICAL_TEXT_FIELDS.forEach((fieldName) => {
    if (hasOwn(source, fieldName)) {
      payload[fieldName] = normalizeNullableText(source[fieldName]);
    }
  });

  VEHICLE_CANONICAL_DATE_FIELDS.forEach((fieldName) => {
    if (hasOwn(source, fieldName)) {
      payload[fieldName] = normalizeNullableDate(source[fieldName]);
    }
  });

  VEHICLE_CANONICAL_TIME_FIELDS.forEach((fieldName) => {
    if (hasOwn(source, fieldName)) {
      payload[fieldName] = normalizeNullableTime(source[fieldName]);
    }
  });

  return payload;
}