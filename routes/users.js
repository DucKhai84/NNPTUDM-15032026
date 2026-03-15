var express = require("express");
var router = express.Router();
let userModel = require("../schemas/users");

/* GET all users */
router.get("/", async function (req, res, next) {
  let result = await userModel.findMany({
    where: { status: true },
    include: { role: true },
  });
  res.send(result);
});

router.get("/:id", async function (req, res, next) {
  try {
    let id = parseInt(req.params.id);
    let result = await userModel.findFirst({
      where: { id: id, status: true },
      include: { role: true },
    });
    if (result) {
      res.send(result);
    } else {
      res.status(404).send({ message: "ID NOT FOUND" });
    }
  } catch (error) {
    res.status(404).send({ message: error.message });
  }
});

router.post("/", async function (req, res, next) {
  try {
    let newUser = await userModel.create({
      data: {
        username: req.body.username,
        email: req.body.email,
        password: req.body.password,
        fullname: req.body.fullname,
        avatarUrl: req.body.avatarUrl,
        status: req.body.status,
        roleId: parseInt(req.body.roleId),
      },
    });
    res.send(newUser);
  } catch (error) {
    res.status(400).send({ message: error.message });
  }
});

router.put("/:id", async function (req, res, next) {
  try {
    let id = parseInt(req.params.id);
    let payload = { ...req.body };
    if (payload.roleId) payload.roleId = parseInt(payload.roleId);

    let updatedItem = await userModel.update({
      where: { id: id },
      data: payload,
    });
    res.send(updatedItem);
  } catch (error) {
    res.status(400).send({ message: error.message });
  }
});

router.delete("/:id", async function (req, res, next) {
  try {
    let id = parseInt(req.params.id);
    let updatedItem = await userModel.update({
      where: { id: id },
      data: { status: false },
    });
    res.send(updatedItem);
  } catch (error) {
    res.status(404).send({ message: error.message });
  }
});

router.post("/enable", async function (req, res, next) {
  try {

    const { email, username } = req.body;

    if (!email || !username) {
      return res.status(400).send({
        message: "Email and username are required"
      });
    }

    // tìm user
    const user = await userModel.findFirst({
      where: {
        email: email,
        username: username
      }
    });

    if (!user) {
      return res.status(404).send({
        message: "USER NOT FOUND"
      });
    }

    // update status
    const updatedUser = await userModel.update({
      where: { id: user.id },
      data: {
        status: true
      }
    });

    res.status(200).send({
      message: "User enabled successfully",
      data: updatedUser
    });

  } catch (error) {
    res.status(400).send({
      message: error.message
    });
  }
});

router.post("/disable", async function (req, res, next) {
  try {
    const { email, username } = req.body;

    if (!email || !username) {
      return res.status(400).send({
        message: "Email and username are required"
      });
    }

    // tìm user
    const user = await userModel.findFirst({
      where: {
        email: email,
        username: username
      }
    });

    if (!user) {
      return res.status(404).send({
        message: "USER NOT FOUND"
      });
    }

    // update status
    const updatedUser = await userModel.update({
      where: { id: user.id },
      data: {
        status: false
      }
    });

    res.status(200).send({
      message: "User disabled successfully",
      data: updatedUser
    });

  } catch (error) {
    res.status(400).send({
      message: error.message
    });
  }
});

router.get("/role/id/users/:roleId", async function (req, res, next) {
  try {
    const roleId = parseInt(req.params.roleId);
    const user = await userModel.findFirst({
      where: {
        roleId: roleId
      }
    });
    if (!user) {
      return res.status(404).send({
        message: "USER NOT FOUND"
      });
    }
    res.status(200).send({
      message: "User found successfully",
      data: user
    });
  } catch (error) {
    res.status(400).send({
      message: error.message
    });
  }
});

module.exports = router;
