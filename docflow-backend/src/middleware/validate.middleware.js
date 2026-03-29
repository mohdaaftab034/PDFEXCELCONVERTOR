import ApiError from '../utils/ApiError.js';

export const validate = (schema) => (req, res, next) => {
  try {
    const updatedReq = schema.parse({
      body: req.body,
      query: req.query,
      params: req.params,
    });
    
    // Replace with validated/transformed data
    req.body = updatedReq.body || req.body;
    req.query = updatedReq.query || req.query;
    req.params = updatedReq.params || req.params;
    
    next();
  } catch (error) {
    const messages = error.errors.map(err => `${err.path.join('.')}: ${err.message}`).join(', ');
    next(ApiError.badRequest(messages));
  }
};
