------------------------------------------------------
-- USER & RBAC MANAGEMENT
------------------------------------------------------
CREATE TABLE usertype (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT
);

CREATE TABLE roles (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT
);

CREATE TABLE "user" (
    id SERIAL PRIMARY KEY,
    fullname VARCHAR(150),
    phonenumber VARCHAR(15) UNIQUE NOT NULL,
    email VARCHAR(150),
    passwordhash TEXT,
    address TEXT,
    isactive BOOLEAN DEFAULT TRUE,
    kycverified BOOLEAN DEFAULT FALSE,
    usertypeid INT REFERENCES usertype(id) ON DELETE SET NULL,
    createdat TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedat TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE userrolemapper (
    id SERIAL PRIMARY KEY,
    userid INT REFERENCES "user"(id) ON DELETE CASCADE,
    roleid INT REFERENCES roles(id) ON DELETE CASCADE
);

CREATE TABLE features (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT
);

CREATE TABLE featurerolemapping (
    id SERIAL PRIMARY KEY,
    featureid INT REFERENCES features(id) ON DELETE CASCADE,
    roleid INT REFERENCES roles(id) ON DELETE CASCADE
);

------------------------------------------------------
-- BRAND (OSIS) & MANUFACTURING
------------------------------------------------------
CREATE TABLE brands (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    contactinfo TEXT,
    createdat TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE manufacturers (
    id SERIAL PRIMARY KEY,
    brandid INT NOT NULL REFERENCES brands(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    address TEXT,
    contactinfo TEXT,
    createdat TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

------------------------------------------------------
-- PRODUCTS & CATEGORIES (needed before stock/orders)
------------------------------------------------------
CREATE TABLE productcategories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    createdat TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE products (
    id SERIAL PRIMARY KEY,
    brandid INT NOT NULL REFERENCES brands(id) ON DELETE CASCADE,
    categoryid INT NOT NULL REFERENCES productcategories(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    sku VARCHAR(50),
    baseprice DECIMAL(12,2) NOT NULL,
    createdat TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE productimages (
    id SERIAL PRIMARY KEY,
    productid INT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    imageurl TEXT NOT NULL,
    alttext VARCHAR(255),
    isprimary BOOLEAN DEFAULT FALSE,
    sortorder INT,
    createdat TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

------------------------------------------------------
-- MANUFACTURING ORDERS
------------------------------------------------------
CREATE TABLE manufacturingorders (
    id SERIAL PRIMARY KEY,
    brandid INT NOT NULL REFERENCES brands(id) ON DELETE CASCADE,
    manufacturerid INT NOT NULL REFERENCES manufacturers(id) ON DELETE CASCADE,
    status VARCHAR(20) NOT NULL CHECK (status IN ('pending','in_progress','completed')),
    createdat TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE manufacturingorderitems (
    id SERIAL PRIMARY KEY,
    orderid INT NOT NULL REFERENCES manufacturingorders(id) ON DELETE CASCADE,
    productid INT NOT NULL REFERENCES products(id),
    quantity INT NOT NULL,
    batchno VARCHAR(50),
    attachqr BOOLEAN DEFAULT FALSE,
    incentivevalue DECIMAL(10,2),
    qrmetadata TEXT
);

------------------------------------------------------
-- DISTRIBUTION ENTITIES
------------------------------------------------------
CREATE TABLE superstockists (
    id SERIAL PRIMARY KEY,
    brandid INT NOT NULL REFERENCES brands(id) ON DELETE CASCADE,
    name VARCHAR(150) NOT NULL,
    address TEXT,
    contactinfo TEXT,
    gstnumber VARCHAR(30),
    createdat TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedat TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE dealers (
    id SERIAL PRIMARY KEY,
    brandid INT NOT NULL REFERENCES brands(id) ON DELETE CASCADE,
    superstockistid INT REFERENCES superstockists(id) ON DELETE SET NULL,
    name VARCHAR(100) NOT NULL,
    address TEXT,
    contactinfo TEXT,
    createdat TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

------------------------------------------------------
-- GENERIC STOCK MANAGEMENT
------------------------------------------------------
CREATE TABLE stock (
    id SERIAL PRIMARY KEY,
    ownertype VARCHAR(20) NOT NULL CHECK (ownertype IN ('brand','superstockist','dealer')),
    ownerid INT NOT NULL,
    productid INT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    batchno VARCHAR(50),
    quantity INT NOT NULL,
    availablequantity INT NOT NULL,
    createdat TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedat TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

------------------------------------------------------
-- GENERIC ORDER MANAGEMENT
------------------------------------------------------
CREATE TABLE orders (
    id SERIAL PRIMARY KEY,
    ownertype_from VARCHAR(20) NOT NULL CHECK (ownertype_from IN ('brand','superstockist')),
    ownerid_from INT NOT NULL,
    ownertype_to VARCHAR(20) NOT NULL CHECK (ownertype_to IN ('superstockist','dealer')),
    ownerid_to INT NOT NULL,
    status VARCHAR(20) NOT NULL CHECK (status IN ('pending','confirmed','shipped','delivered','cancelled')),
    totalamount DECIMAL(12,2) DEFAULT 0,
    orderdiscount DECIMAL(12,2) DEFAULT 0,
    netamount DECIMAL(12,2) DEFAULT 0,
    paymentstatus VARCHAR(20) NOT NULL CHECK (paymentstatus IN ('unpaid','partially_paid','paid')),
    createdat TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedat TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE orderitems (
    id SERIAL PRIMARY KEY,
    orderid INT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    productid INT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    quantity INT NOT NULL,
    baseprice DECIMAL(12,2) NOT NULL,
    discount DECIMAL(12,2) DEFAULT 0,
    finalprice DECIMAL(12,2) NOT NULL,
    subtotal DECIMAL(12,2) NOT NULL
);

CREATE TABLE payments (
    id SERIAL PRIMARY KEY,
    orderid INT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    amount DECIMAL(12,2) NOT NULL,
    method VARCHAR(20) NOT NULL CHECK (method IN ('bank_transfer','cash','credit_terms','cheque')),
    referenceno VARCHAR(100),
    status VARCHAR(20) NOT NULL CHECK (status IN ('pending','confirmed','failed')),
    paidat TIMESTAMP
);

------------------------------------------------------
-- QR CODES & INCENTIVES
------------------------------------------------------
CREATE TABLE qrcodes (
    id SERIAL PRIMARY KEY,
    orderitemid INT NOT NULL REFERENCES manufacturingorderitems(id) ON DELETE CASCADE,
    dealerid INT REFERENCES dealers(id) ON DELETE SET NULL,
    plumberid INT REFERENCES "user"(id) ON DELETE SET NULL,
    isused BOOLEAN DEFAULT FALSE,
    usedat TIMESTAMP,
    scanlocation VARCHAR(255),
    incentivevalue DECIMAL(10,2)
);

------------------------------------------------------
-- PLUMBER LOYALTY & WALLET
------------------------------------------------------
CREATE TABLE wallets (
    id SERIAL PRIMARY KEY,
    plumberid INT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
    totalpoints INT DEFAULT 0,
    redeemedpoints INT DEFAULT 0,
    updatedat TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE transactions (
    id SERIAL PRIMARY KEY,
    walletid INT NOT NULL REFERENCES wallets(id) ON DELETE CASCADE,
    qrid INT REFERENCES qrcodes(id) ON DELETE SET NULL,
    points INT NOT NULL,
    type VARCHAR(20) NOT NULL CHECK (type IN ('credit','debit')),
    status VARCHAR(20) NOT NULL CHECK (status IN ('pending','approved','rejected')),
    createdat TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE redemptions (
    id SERIAL PRIMARY KEY,
    walletid INT NOT NULL REFERENCES wallets(id) ON DELETE CASCADE,
    rewardtype VARCHAR(20) NOT NULL CHECK (rewardtype IN ('upi_transfer','voucher','kit')),
    amount DECIMAL(10,2) NOT NULL,
    status VARCHAR(20) NOT NULL CHECK (status IN ('pending','approved','completed','rejected')),
    requestedat TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    approvedat TIMESTAMP
);

------------------------------------------------------
-- FRAUD DETECTION & LOGGING
------------------------------------------------------
CREATE TABLE frauddetectionrules (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    threshold INT,
    timewindowminutes INT,
    createdat TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE suspiciousscans (
    id SERIAL PRIMARY KEY,
    qrid INT NOT NULL REFERENCES qrcodes(id) ON DELETE CASCADE,
    plumberid INT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
    location VARCHAR(255),
    detectedruleid INT REFERENCES frauddetectionrules(id) ON DELETE SET NULL,
    status VARCHAR(20) NOT NULL CHECK (status IN ('pending','reviewed','confirmed')),
    createdat TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE fraudreports (
    id SERIAL PRIMARY KEY,
    plumberid INT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
    qrid INT REFERENCES qrcodes(id) ON DELETE SET NULL,
    description TEXT,
    status VARCHAR(20) NOT NULL CHECK (status IN ('open','in_review','resolved','blocked')),
    createdat TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE activitylogs (
    id SERIAL PRIMARY KEY,
    userid INT REFERENCES "user"(id) ON DELETE SET NULL,
    action VARCHAR(100),
    details TEXT,
    createdat TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

------------------------------------------------------
-- OFFERS MANAGEMENT
------------------------------------------------------
CREATE TABLE offerbanners (
    id SERIAL PRIMARY KEY,
    brandid INT NOT NULL REFERENCES brands(id) ON DELETE CASCADE,
    title VARCHAR(150) NOT NULL,
    description TEXT,
    bannerimageurl TEXT,
    startdate DATE,
    enddate DATE,
    createdat TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedat TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE offerbannerdealers (
    id SERIAL PRIMARY KEY,
    bannerid INT NOT NULL REFERENCES offerbanners(id) ON DELETE CASCADE,
    dealerid INT NOT NULL REFERENCES dealers(id) ON DELETE CASCADE
);

CREATE TABLE offerbannerproducts (
    id SERIAL PRIMARY KEY,
    bannerid INT NOT NULL REFERENCES offerbanners(id) ON DELETE CASCADE,
    productid INT NOT NULL REFERENCES products(id) ON DELETE CASCADE
);

------------------------------------------------------
-- UNION LEADER MAPPING
------------------------------------------------------
CREATE TABLE unionleaders (
    id SERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    contactinfo TEXT,
    region VARCHAR(100),
    createdat TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE plumberunionmapping (
    id SERIAL PRIMARY KEY,
    plumberid INT NOT NULL REFERENCES "users"(id) ON DELETE CASCADE,
    unionleaderid INT NOT NULL REFERENCES unionleaders(id) ON DELETE CASCADE,
    createdat TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
