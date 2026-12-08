const logger = (req, res, next) => {
  const start = Date.now();

  res.on('finish', () => {
    const time = Date.now() - start;
    const color = res.statusCode < 400 ? '\x1b[32m' : '\x1b[31m';
    const zero = '\x1b[0m';

    console.log(
      `${color}[${res.statusCode}]${zero}`,
      `${req.method.padEnd(7)} ${req.url.padEnd(30)}`,
      `${time}ms`
    );
  });

  next();
};

module.exports = logger;
