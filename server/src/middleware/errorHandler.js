export function notFound(req, res) { res.status(404).json({ message: 'The requested page was not found.' }); }
export function errorHandler(err, req, res, next) {
  console.error(err.message);
  if (err.code === 11000) return res.status(409).json({ message: 'This email or booking already exists.' });
  if (err.name === 'ValidationError') return res.status(400).json({ message: 'Please check the information you entered.' });
  res.status(err.status || 500).json({ message: err.status ? err.message : 'Something went wrong. Please try again.' });
}
