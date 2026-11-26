const axios = require('axios');
const express = require('express');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

// Task 6: Register a new user
public_users.post("/register", (req, res) => {
  const username = req.body.username;
  const password = req.body.password;
  if (username && password) {
    if (!isValid(username)) {
      users.push({ "username": username, "password": password });
      return res.status(200).json({ message: "User successfully registered. Now you can login" });
    } else {
      return res.status(404).json({ message: "User already exists!" });
    }
  }
  return res.status(404).json({ message: "Unable to register user." });
});

// Task 1: Get all books - using async callback function
function getAllBooks(callback) {
  setTimeout(() => callback(null, books), 0);
}
public_users.get('/', function (req, res) {
  getAllBooks((err, allBooks) => {
    if (err) return res.status(500).json({ message: "Error retrieving books" });
    return res.status(200).json(allBooks);
  });
});

// Task 2: Get book by ISBN - using Promises
function getBookByISBN(isbn) {
  return new Promise((resolve, reject) => {
    const book = books[isbn];
    if (book) resolve(book);
    else reject("Book not found");
  });
}
public_users.get('/isbn/:isbn', function (req, res) {
  getBookByISBN(req.params.isbn)
    .then((book) => res.status(200).json(book))
    .catch((err) => res.status(404).json({ message: err }));
});

// Task 3: Get books by author - using async/await
function getBooksByAuthor(author) {
  return new Promise((resolve) => {
    const result = {};
    for (const isbn in books) {
      if (books[isbn].author === author) result[isbn] = books[isbn];
    }
    resolve(result);
  });
}
public_users.get('/author/:author', async function (req, res) {
  const result = await getBooksByAuthor(req.params.author);
  if (Object.keys(result).length > 0) return res.status(200).json(result);
  return res.status(404).json({ message: "Books by author " + req.params.author + " not found" });
});

// Task 4: Get books by title - using async/await
function getBooksByTitle(title) {
  return new Promise((resolve) => {
    const result = {};
    for (const isbn in books) {
      if (books[isbn].title === title) result[isbn] = books[isbn];
    }
    resolve(result);
  });
}
public_users.get('/title/:title', async function (req, res) {
  const result = await getBooksByTitle(req.params.title);
  if (Object.keys(result).length > 0) return res.status(200).json(result);
  return res.status(404).json({ message: "Books with title " + req.params.title + " not found" });
});

// Task 5: Get book review
public_users.get('/review/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  if (books[isbn]) return res.status(200).json(books[isbn].reviews);
  return res.status(404).json({ message: "Book with ISBN " + isbn + " not found" });
});

// Task 10: Node.js program with 4 methods using Axios (async callback, Promises, async/await)
// These functions call the running server at http://localhost:5000
const baseUrl = 'http://localhost:5000';
function getAllBooksAxios(callback) {
  axios.get(baseUrl + '/').then((response) => callback(null, response.data)).catch((err) => callback(err, null));
}
function getBookByIsbnAxios(isbn) {
  return axios.get(baseUrl + '/isbn/' + isbn).then((response) => response.data);
}
async function getBooksByAuthorAxios(author) {
  const response = await axios.get(baseUrl + '/author/' + author);
  return response.data;
}
async function getBooksByTitleAxios(title) {
  const response = await axios.get(baseUrl + '/title/' + title);
  return response.data;
}

module.exports.general = public_users;
module.exports.getAllBooksAxios = getAllBooksAxios;
module.exports.getBookByIsbnAxios = getBookByIsbnAxios;
module.exports.getBooksByAuthorAxios = getBooksByAuthorAxios;
module.exports.getBooksByTitleAxios = getBooksByTitleAxios;
