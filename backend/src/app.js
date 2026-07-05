require('dotenv').config()
const express = require("express")
const pool = require("./config/pool")
const app = express()
const bcrypt = require("bcrypt")
const jwt = require("jsonwebtoken")
const generatetoken = require("./utils/jwt")
const authenticate = require('./middleware/auth');
const cors = require('cors');
const nodemailer = require("nodemailer");
const upload = require("./middleware/multer")
const addProduct = require("./controller/add.product")
const fs = require("fs");
const path = require("path");
const logActivity = require("./utils/activityLogger")

app.use(express.json())
app.use(cors())


const otpStore = {}; 
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

/**
 * GET used to get the user full profile
 * endpoints => /inventory/user_profile
 * In this we have to send the authentication bearer token
  */
app.get('/inventory/user_profile', authenticate, async (req, res) => {
    try {
        const [rows] = await pool.query(
            'SELECT id, name, email FROM users WHERE id = ?',
            [req.user.id]
        );

        res.status(200).json(rows[0]);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

/**
 * GET request to fetch the user
 * endpoints => /inventory/all_users
 */

app.get("/inventory/all_users", async (req,res) => {
    const [rows] = await pool.query(
        'SELECT * FROM users',
    )

    res.status(201).json({
        message : "Users Fetched successfully",
        rows: rows
    })
})

/**
 * POST to add user in database
 * enpoints => /inventory/add_users
 * Important paramaters => name, email, password are required by the user
 * Use for Signup process
 */
app.post("/inventory/signup", async (req,res) => {
    try {
        const {name, email, password_hash} = req.body
        //check if user exists
        const [existing] = await pool.query(
            'SELECT * FROM users WHERE email=?',
            [email]
        )
        if(existing.length>0){
            return res.status(400).json({
                message:"Email is already registered"
            })
        }
        const hashpassword = await bcrypt.hash(password_hash,10)

        const [result] = await pool.query(
            'INSERT INTO users (name,email,password_hash) VALUES (?,?,?)',
            [name,email,hashpassword]
        )
        res.status(201).json({
            message:"Signup Successfully",
            userID: result.insertId
        })
    } catch (error) {
        res.status(500).json({
            error: error.message
        })
    }
})

/**
 * PATCH to update the detail of the user
 * endpoints => /inventory/update_user_detail/:id
 */
app.patch("/inventory/update_users/:id", async (req,res) => {
    try {
        const {name,email} = req.body
        const {id} = req.params;

        if(name){
            await pool.query(
            'UPDATE users SET name=? WHERE id =?',
            [name,id]
        )
        }
       if(email){
        await pool.query(
            'UPDATE users SET email = ? WHERE id=?',
            [email,id]
        )
        }
        
        res.status(201).json({
            message: "User updated successfully"
        })
    } catch (error) {
        res.status(500).json({
            error:error.message
        })
    }
})

/**
 * PATCH to update the password of the user
 * endpoints => /inventory/forgot_password
 */
app.post("/inventory/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;

    const [users] = await pool.query(
      "SELECT id,email FROM users WHERE email = ?",
      [email]
    );

    if (users.length === 0) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const user = users[0];

    const resetToken = jwt.sign(
      { id: user.id },
      process.env.JWT_TOKEN,
      { expiresIn: "5m" }
    );

    const resetLink =`${process.env.CLIENT_URL}/reset-password/${resetToken}`;

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Password Reset Request",
      html: `
        <h2>Reset Password</h2>
        <p>Click the button below to reset your password.</p>

        <a href="${resetLink}"
           style="
            background:#007bff;
            color:white;
            padding:10px 20px;
            text-decoration:none;
            border-radius:5px;
           ">
          Reset Password
        </a>

        <p>This link expires in 5 minutes.</p>
      `,
    });

    res.status(200).json({
      message: "Password reset link sent successfully",
    });

  } catch (error) {
    res.status(500).json({
      error: error.message,
    });
  }
});

/**
 * PATCH use to reset the password of the user
 * endpoints => /inventory/reser-password/:token
 */
app.patch("/inventory/reset-password/:token", async (req, res) => {
  try {
    const { token } = req.params;
    const { password_hash } = req.body;

    if (!password_hash) {
      return res.status(400).json({
        message: "Password is required",
      });
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_TOKEN
    );

    const hashedPassword = await bcrypt.hash(
      password_hash,
      10
    );

    const [result] = await pool.query(
      "UPDATE users SET password_hash = ? WHERE id = ?",
      [hashedPassword, decoded.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.status(200).json({
      message: "Password updated successfully",
    });

  } catch (error) {
    return res.status(400).json({
      message: "Invalid or expired token",
    });
  }
});

/**
 * DELETE to remove user from the databse
 * endpoints => /inventory/remove_user/:id
 */
app.delete("/inventory/remove_user/:id", async (req,res)=>{
   try {
        const {id} = req.params
        const [ result] = await pool.query(
            'DELETE FROM users WHERE id = ?',
            [id]
        )
        if(result.affectedRows===0){
            res.status(400).json({
                message: "User not found"
            })
        }
        res.status(201).json({
            message: "User remove from database successfully"
        })
   } catch (error) {
        res.status(400).json({
            error: error.message
        })
   }
})

/**
 * GET to login in our website
 * endpoints => /inventory/login
 */
app.post("/inventory/login", async (req,res) => {
    try {
        const {email,password_hash} = req.body
        const [result] = await pool.query(
            'SELECT * FROM users WHERE email=?',
            [email]
        )
        if(result.length===0){
            return res.status(400).json({
                message: "User not found"
            })
        }
        let user = result[0]
        const ismatch = await bcrypt.compare(
            password_hash,
            user.password_hash,
        )
        if(!ismatch){
            return res.status(400).json({
                message: "Incorrect Password"
            })
        }
        const token = generatetoken(user.id, user.email)
        await pool.query(
            'UPDATE users SET token = ? WHERE id = ?',
            [token, user.id]
        );

        res.status(200).json({
            message:"login successful",
            token,
            user: {
                id: user.id,
                name: user.name,
                email:user.email
            }
        })
    } catch (error) {
        console.log(error.response?.data);
  console.log(error.response?.status);
        res.status(400).json({
            success: false,
            error: error.message
        })        
    }
})

/**
 * POST for logging out 
 * endpoints => /inventory/logout
 * Important paramters Authorization Bearer token in header of postman
 */
app.post('/inventory/logout', authenticate, async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        const token = authHeader.split(' ')[1];

        await pool.query(
            'INSERT INTO token_blacklist (token) VALUES (?)',
            [token]
        );

        await pool.query(
            'UPDATE users SET token = NULL WHERE id = ?',
            [req.user.id]
        );
        res.status(200).json({
            message: 'Logged out successfully'
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});


/**
 * POST this method is used to send the otp on the user email
 * endpoints => /inventory/send-otp
 */
app.post("/inventory/send-otp", async (req, res) => {
    try {
        const { name, email, password_hash } = req.body;

        const [existing] = await pool.query(
            "SELECT * FROM users WHERE email=?",
            [email]
        );

        if (existing.length > 0) {
            return res.status(400).json({
                message: "Email already registered"
            });
        }

        const otp = Math.floor(100000 + Math.random() * 900000);
        // Store temporarily (use Redis/database)
        otpStore[email] = {
            otp,
            name,
            password_hash,
            expires: '5m'
        };

        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: email,
            subject: "Email Verification OTP",
            text: `Your OTP is ${otp}`
        });

        res.status(200).json({
            message: "OTP sent successfully"
        });

    } catch (error) {
    console.error(error);

    res.status(500).json({
        error: error.message
    });
}
});

/**
 * POST this method is used to verify the otp which is send on the user email
 * endpoints => /inventory/verify-otp
 */
app.post("/inventory/verify-otp", async (req, res) => {
    try {
        const { email, otp } = req.body;

        const data = otpStore[email];

        if (!data) {
            return res.status(400).json({
                message: "OTP not found"
            });
        }

        if (Date.now() > data.expires) {
            delete otpStore[email];
            return res.status(400).json({
                message: "OTP expired"
            });
        }

        if (parseInt(otp) !== data.otp) {
            return res.status(400).json({
                message: "Invalid OTP"
            });
        }

        const hashedPassword = await bcrypt.hash(
            data.password_hash,
            10
        );

        const [result] = await pool.query(
            "INSERT INTO users (name,email,password_hash) VALUES (?,?,?)",
            [data.name, email, hashedPassword]
        );

        delete otpStore[email];

        res.status(201).json({
            message: "Signup successful",
            userId: result.insertId
        });

    } catch (error) {
        console.error("VERIFY OTP ERROR:", error);

        res.status(500).json({
            error: error.message
        });
    }
});


/**
 * POST this method is used to add the product for the logged in user
 * endpoints => /inventory/add-product
 */
app.post("/inventory/add-products",authenticate,upload.single("image"),addProduct);

/**
 * GET this method is used to get all the products of the logged in users
 * endpoints => /inventory/get-product
 */
app.get("/inventory/get-products", authenticate, async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM products WHERE user_id = ?",
      [req.user.id]
    );

    res.status(200).json({
      products: rows,
    });

  } catch (error) {
    res.status(500).json({
      error: error.message,
    });
  }
});

/**
 * USE it is use to access all the files present in the upload folder
 * endpoints => /uploads
 */
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

/**
 * DELETE this delete is used to delete the product for the particular user logged in user
 * endpoints => /inventory/delete
 */


app.delete("/inventory/delete/:pro_id", authenticate, async (req, res) => {
  try {
    const { pro_id } = req.params;

    const [products] = await pool.query(
      "SELECT name, image FROM products WHERE pro_id = ?",
      [pro_id]
    );

    if (products.length === 0) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    const product = products[0];

    if (product.image) {
      const imagePath = path.join(
        __dirname,
        "../uploads",
        product.image
      );

      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }

    await pool.query(
      "DELETE FROM products WHERE pro_id = ?",
      [pro_id]
    );

    await logActivity(
      req.user.id,
      "PRODUCT_DELETED",
      product.name
    );

    res.json({
      message: "Product and image deleted successfully",
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Server error",
    });
  }
});

/**
 * PATCH this is used to update the details of the products 
 * endpoints =>     /inventory/update/:pro_id
 */
app.patch("/inventory/update/:pro_id", authenticate, async (req, res) => {
  try {
    const { pro_id } = req.params;
    const updates = req.body;

    const [product] = await pool.query(
      "SELECT name FROM products WHERE pro_id = ?",
      [pro_id]
    );

    const fields = [];
    const values = [];

    Object.entries(updates).forEach(([key, value]) => {
      fields.push(`${key} = ?`);
      values.push(value);
    });

    values.push(pro_id);

    const query = `
      UPDATE products
      SET ${fields.join(", ")}
      WHERE pro_id = ?
    `;

    await pool.query(query, values);

    await logActivity(
      req.user.id,
      "PRODUCT_UPDATED",
      product[0]?.name || "Product"
    );

    res.json({
      message: "Product updated successfully",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Server error",
    });
  }
});

app.get("/inventory/activity",authenticate,async (req, res) => {
    const [activities] = await pool.query(
      `SELECT *
       FROM activity_logs
       WHERE user_id=?
       ORDER BY created_at DESC
       LIMIT 10`,
      [req.user.id]
    );

    res.json({
      activities,
    });
  }
);


app.post("/inventory/send-low-stock-alert", authenticate, async (req, res) => {
  try {
    const userId = req.user.id;

    const [users] = await pool.query(
      `SELECT name, email FROM users WHERE id = ?`,
      [userId]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const user = users[0];

    const [products] = await pool.query(
      `
        SELECT name, stock
        FROM products
        WHERE user_id = ?
          AND stock <= 5
      `,
      [userId]
    );

    if (products.length === 0) {
      return res.json({
        success: true,
        message: "No low stock products",
      });
    }

    const productList = products
      .map(
        (product) => `
          <li style="margin-bottom: 8px;">
            <strong>${product.name}</strong> — ${product.stock} left
          </li>
        `
      )
      .join("");

    await transporter.sendMail({
      from: `"Inventory Pro" <${process.env.EMAIL_USER}>`,
      to: user.email,
      subject: "⚠️ Low Stock Alert - Inventory Pro",
      html: `
        <div style="font-family: Arial, sans-serif; background: #f4f7fc; padding: 30px;">
          <div style="max-width: 650px; margin: auto; background: white; border-radius: 16px; overflow: hidden;">
            
            <div style="background: #2563eb; padding: 28px; text-align: center; color: white;">
              <h1 style="margin: 0;">📦 Inventory Pro</h1>
              <p style="margin: 10px 0 0;">Smart Inventory Management</p>
            </div>

            <div style="padding: 32px;">
              <h2 style="color: #0f172a;">Hello ${user.name} 👋</h2>

              <p style="color: #475569; line-height: 1.7;">
                Some products in your inventory are running low.
              </p>

              <div style="background: #fff7ed; border-left: 5px solid #f97316; padding: 18px; border-radius: 10px;">
                <h3 style="margin-top: 0; color: #ea580c;">⚠️ Low Stock Products</h3>
                <ul style="color: #334155; line-height: 1.7;">
                  ${productList}
                </ul>
              </div>

              <div style="text-align: center; margin-top: 30px;">
                <a
                  href="http://localhost:5173/profile"
                  style="background: #2563eb; color: white; padding: 13px 24px; border-radius: 9px; text-decoration: none; font-weight: bold;"
                >
                  Open Dashboard
                </a>
              </div>
            </div>

            <div style="background: #f8fafc; padding: 20px; text-align: center; color: #64748b; font-size: 13px;">
              © 2026 Inventory Pro CRM<br />
              Automated stock notification.
            </div>
          </div>
        </div>
      `,
    });

    return res.json({
      success: true,
      message: "Low-stock alert email sent",
    });
  } catch (err) {
    console.error("Email Alert Error:", err);

    return res.status(500).json({
      success: false,
      error: err.message,
    });
  }
});
module.exports = app