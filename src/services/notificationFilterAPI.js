/**
 * Notification Filter API Service
 * Wrapper cho batch endpoints
 */

const API_BASE = import.meta.env.DEV
  ? '/api'
  : (import.meta.env.VITE_API_BASE_URL || 'http://103.200.20.253:5000/api');

/**
 * GET /api/push-notifications/filter-data/batch
 * Fetch vehicles + service types cho danh sách khách hàng
 * 
 * @param {number[]} customerIds - Array of customer IDs
 * @param {number} limit - Max service orders per customer (default: 100)
 * @returns {Promise<{success, data, meta}>}
 */
export async function getBatchFilterData(customerIds, limit = 100) {
  if (!Array.isArray(customerIds) || customerIds.length === 0) {
    throw new Error('customerIds must be a non-empty array');
  }

  if (customerIds.length > 100) {
    throw new Error('Maximum 100 customer IDs per request');
  }

  const idStr = customerIds.join(',');
  const url = `${API_BASE}/push-notifications/filter-data/batch?customer_ids=${idStr}&limit=${limit}`;

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      }
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status} ${response.statusText}`);
    }

    const json = await response.json();
    
    if (!json.success) {
      throw new Error(json.error || 'Unknown API error');
    }

    return json;
  } catch (err) {
    console.error('getBatchFilterData error:', err);
    throw err;
  }
}

/**
 * GET /api/push-notifications/filter-data/extract
 * Extract filter options (keywords + service types) từ customers
 * 
 * @param {number[]} customerIds - Array of customer IDs
 * @returns {Promise<{success, data: {vehicle_keywords, service_types}, meta}>}
 */
export async function getFilterOptions(customerIds) {
  if (!Array.isArray(customerIds) || customerIds.length === 0) {
    throw new Error('customerIds must be a non-empty array');
  }

  const idStr = customerIds.join(',');
  const url = `${API_BASE}/push-notifications/filter-data/extract?customer_ids=${idStr}`;

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      }
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status} ${response.statusText}`);
    }

    const json = await response.json();
    
    if (!json.success) {
      throw new Error(json.error || 'Unknown API error');
    }

    return json;
  } catch (err) {
    console.error('getFilterOptions error:', err);
    throw err;
  }
}

/**
 * Batch fetch with retry logic
 * Thử lại nếu fail
 * 
 * @param {number[]} customerIds
 * @param {number} maxRetries - Default: 3
 * @param {number} delay - Delay between retries (ms), default: 1000
 */
export async function getBatchFilterDataWithRetry(customerIds, maxRetries = 3, delay = 1000) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await getBatchFilterData(customerIds);
    } catch (err) {
      if (i === maxRetries - 1) throw err;
      
      console.warn(`Retry ${i + 1}/${maxRetries - 1} for getBatchFilterData...`);
      await new Promise(r => setTimeout(r, delay * (i + 1))); // Exponential backoff
    }
  }
}

/**
 * Split large batch into smaller chunks
 * Useful nếu có >100 customers
 * 
 * @param {number[]} customerIds
 * @param {number} chunkSize - Default: 100
 * @returns {Promise<all results combined>}
 */
export async function getBatchFilterDataChunked(customerIds, chunkSize = 100) {
  if (!Array.isArray(customerIds) || customerIds.length === 0) {
    throw new Error('customerIds must be a non-empty array');
  }

  const chunks = [];
  for (let i = 0; i < customerIds.length; i += chunkSize) {
    chunks.push(customerIds.slice(i, i + chunkSize));
  }

  try {
    const results = await Promise.all(
      chunks.map(chunk => getBatchFilterData(chunk))
    );

    // Combine all results
    const combinedData = results.flatMap(r => r.data || []);
    
    return {
      success: true,
      data: combinedData,
      meta: {
        count: combinedData.length,
        requested: customerIds.length,
        chunks: chunks.length,
        timestamp: new Date().toISOString()
      }
    };
  } catch (err) {
    console.error('getBatchFilterDataChunked error:', err);
    throw err;
  }
}
