const http = require('http');

http.get('http://localhost:3000/api/v1/products?limit=1', (res) => {
  let data = '';
  res.on('data', (chunk) => { data += chunk; });
  res.on('end', () => {
    try {
      const json = JSON.parse(data);
      console.log('Meta:', JSON.stringify(json.meta, null, 2));
    } catch (e) {
      console.log(data);
    }
  });
}).on('error', (err) => {
  console.error(err.message);
});
