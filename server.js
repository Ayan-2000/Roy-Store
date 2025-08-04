const express = require('express');
const bodyParser = require('body-parser');
const expressLayouts = require('express-ejs-layouts');
const app = express();
const session = require('express-session');
const db = require('./db');

app.use(session({
  secret: 'colorfulshopsecret',
  resave: false,
  saveUninitialized: false
}));

function requireLogin(req, res, next) {
  if (!req.session.user) {
    return res.redirect('/login');
  }
  next();
}



const products = [
  { id: 1, name: 'Rainbow Mug', price: 9.99, color: '#fdcb6e', image: 'https://rukminim2.flixcart.com/image/1200/1200/kqpj4i80/mug/m/e/b/rainbow-1-flipkart-smartbuy-original-imag4nshkgwgssgn.jpeg' },
  { id: 2, name: 'Sunny T-shirt', price: 15.49, color: '#00b894', image: 'https://www.burgerbaeclothing.com/cdn/shop/files/stay-sunny-drop-sleeved-tee-t-shirt-for-men-burgerbae-1.jpg?v=1753535019' },
  { id: 3, name: 'Sky Notebook', price: 5.99, color: '#0984e3', image: 'https://m.media-amazon.com/images/I/81MtrbL7rxS.jpg' },
];

let cart = [];

app.use(express.static('public'));
app.use(bodyParser.urlencoded({ extended: true }));
app.set('view engine', 'ejs');
app.use(expressLayouts);
app.set('layout', 'layout');

app.get('/', requireLogin, (req, res) => {
  res.render('index', { products, cartCount: cart.length });
});

app.post('/add-to-cart', requireLogin, (req, res) => {
  try {
    const id = parseInt(req.body.id);
    const product = products.find(p => p.id === id);
    if (product) cart.push(product);
    res.redirect('/cart');
  } catch (err) {
    res.status(500).send('Error adding to cart');
  }
});


app.get('/cart', requireLogin, (req, res) => {
  res.render('cart', { cart, cartCount: cart.length });
});

app.post('/remove-from-cart', requireLogin, (req, res) => {
  try {
    const idx = parseInt(req.body.index);
    if (!isNaN(idx) && idx >= 0 && idx < cart.length) {
      cart.splice(idx, 1);
    }
    res.redirect('/cart');
  } catch (err) {
    res.status(500).send('Error removing from cart');
  }
});

app.get('/login', (req, res) => {
  res.render('login', { error: null, cartCount: 0 });
});

app.post('/login', (req, res) => {
  const { username, password } = req.body;
  db.get('SELECT * FROM users WHERE username = ? AND password = ?', [username, password], (err, user) => {
    if (err) return res.render('login', { error: 'Database error', cartCount: 0 });
    if (!user) return res.render('login', { error: 'Invalid credentials', cartCount: 0 });
    req.session.user = user.username;
    res.redirect('/');
  });
});

app.get('/signup', (req, res) => {
  res.render('signup', { error: null, cartCount: 0 });
});

app.post('/signup', (req, res) => {
  const { username, password } = req.body;
  db.run('INSERT INTO users (username, password) VALUES (?, ?)', [username, password], function(err) {
    if (err) {
      let msg = 'Signup failed';
      if (err.code === 'SQLITE_CONSTRAINT') msg = 'Username already exists';
      return res.render('signup', { error: msg });
    }
    req.session.user = username;
    res.redirect('/');
  });
});


app.listen(3000, () => console.log('Shop running at http://localhost:3000'));
