// controllers/usersController.js
const usersStorage = require("../storages/usersStorage");
const {body, validationResult, matchedData} = require('express-validator');

const alphaErr = "must only contain letters."
const lengthErr = "must be between 2 and 20 characters."

const validateUser = [
    body("firstName").trim().isAlpha().withMessage(`First name ${alphaErr}`).isLength({min:2, max:20}).withMessage(`First name ${lengthErr}`),
    body("lastName").trim().isAlpha().withMessage(`Last name ${alphaErr}`).isLength({min:2, max:20}).withMessage(`Last name ${lengthErr}`),
    body("email").trim().isEmail().withMessage("Invalid email address.").normalizeEmail(),
    body("age").isInt({min:18, max:120}).withMessage("Age must be a valid number between 18 and 120."),
    body("bio").trim().isLength({min:10, max:300}).withMessage("Bio must be between 10 and 300 characters.")
]

exports.usersListGet = (req, res) => {
  res.render("index", {
    title: "User list",
    users: usersStorage.getUsers(),
  });
};

exports.usersCreateGet = (req, res) => {
  res.render("createUser", {
    title: "Create user",
  });
};

exports.usersCreatePost = [
    validateUser,
    (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).render("createUser", {
                title: "Create user",
                errors: errors.array(),
            });
        }
        const { firstName, lastName } = req.body;
  usersStorage.addUser({ firstName, lastName });
  res.redirect("/");
    }
]

exports.usersUpdateGet = (req, res) => {
  const user = usersStorage.getUser(req.params.id);
  res.render("updateUser", {
    title: "Update user",
    user: user,
  });
};

exports.usersUpdatePost = [
  validateUser,
  (req, res) => {
    const user = usersStorage.getUser(req.params.id);
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).render("updateUser", {
        title: "Update user",
        user: user,
        errors: errors.array(),
      });
    }
    const { firstName, lastName } = matchedData(req);
    usersStorage.updateUser(req.params.id, { firstName, lastName });
    res.redirect("/");
  }
];

exports.usersDeletePost = (req, res) => {
  usersStorage.deleteUser(req.params.id);
  res.redirect("/");
};

exports.usersSearchGet = (req, res) => {
  const query = req.query.q ? req.query.q.toLowerCase() : "";
  const users = usersStorage.getUsers().filter(user =>
    user.firstName.toLowerCase().includes(query) ||
    user.lastName.toLowerCase().includes(query) ||
    (user.email && user.email.toLowerCase().includes(query))
  );
  res.render("index", {
    title: `Search results for "${req.query.q}"`,
    users: users,
  });
}