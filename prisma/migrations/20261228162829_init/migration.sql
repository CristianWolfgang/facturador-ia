-- CreateTable
CREATE TABLE "settings" (
    "id" INTEGER NOT NULL PRIMARY KEY,
    "restaurant_name" TEXT,
    "address" TEXT,
    "schedule" TEXT,
    "delivery_enabled" BOOLEAN NOT NULL DEFAULT false,
    "min_delivery_cost_cents" INTEGER NOT NULL DEFAULT 0,
    "delivery_cost_mode" TEXT NOT NULL DEFAULT 'ask_operator',
    "ai_tone" TEXT NOT NULL DEFAULT 'formal',
    "exchange_rate_bs_per_usd_cents" INTEGER,
    "exchange_rate_updated_at" DATETIME,
    "payment_bank" TEXT,
    "payment_phone" TEXT,
    "payment_id_number" TEXT,
    "payment_holder" TEXT,
    "welcome_menu_type" TEXT,
    "welcome_menu_file_path" TEXT,
    "welcome_menu_text" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "dishes" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "category" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "price_cents" INTEGER NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "faqs" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "key" TEXT,
    "is_base" BOOLEAN NOT NULL DEFAULT false,
    "question" TEXT NOT NULL,
    "answer" TEXT,
    "mode" TEXT NOT NULL DEFAULT 'fixed_text',
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "configurable_messages" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "key" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "sessions" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "phone" TEXT NOT NULL,
    "whatsapp_name" TEXT,
    "photo_path" TEXT,
    "needs_action" BOOLEAN NOT NULL DEFAULT false,
    "ai_recommendation" TEXT,
    "open_order_id" INTEGER,
    "started_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "last_customer_reply_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "sessions_open_order_id_fkey" FOREIGN KEY ("open_order_id") REFERENCES "orders" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "messages" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "session_id" INTEGER NOT NULL,
    "sender" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "text" TEXT,
    "file_path" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "messages_session_id_fkey" FOREIGN KEY ("session_id") REFERENCES "sessions" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "orders" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "session_id" INTEGER,
    "customer_phone" TEXT NOT NULL,
    "customer_name" TEXT,
    "delivery_type" TEXT NOT NULL,
    "delivery_address" TEXT,
    "notes" TEXT,
    "delivery_cost_cents" INTEGER NOT NULL DEFAULT 0,
    "exchange_rate_bs_per_usd_cents" INTEGER NOT NULL,
    "total_usd_cents" INTEGER NOT NULL,
    "total_bs_cents" INTEGER NOT NULL,
    "payment_type" TEXT NOT NULL DEFAULT 'mobile_payment',
    "payment_reference" TEXT,
    "status" TEXT NOT NULL,
    "finalized_at" DATETIME,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "orders_session_id_fkey" FOREIGN KEY ("session_id") REFERENCES "sessions" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "order_items" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "order_id" INTEGER NOT NULL,
    "dish_id" INTEGER,
    "name" TEXT NOT NULL,
    "unit_price_cents" INTEGER NOT NULL,
    "quantity" INTEGER NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "order_items_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "orders" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "order_items_dish_id_fkey" FOREIGN KEY ("dish_id") REFERENCES "dishes" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ai_queue" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "type" TEXT NOT NULL,
    "session_id" INTEGER,
    "order_id" INTEGER,
    "content" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "error_text" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "ai_queue_session_id_fkey" FOREIGN KEY ("session_id") REFERENCES "sessions" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ai_queue_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "orders" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "faqs_key_key" ON "faqs"("key");

-- CreateIndex
CREATE UNIQUE INDEX "configurable_messages_key_key" ON "configurable_messages"("key");

-- CreateIndex
CREATE UNIQUE INDEX "sessions_phone_key" ON "sessions"("phone");

-- CreateIndex
CREATE UNIQUE INDEX "sessions_open_order_id_key" ON "sessions"("open_order_id");

-- CreateIndex
CREATE INDEX "messages_session_id_created_at_idx" ON "messages"("session_id", "created_at");

-- CreateIndex
CREATE INDEX "orders_status_idx" ON "orders"("status");

-- CreateIndex
CREATE INDEX "orders_finalized_at_idx" ON "orders"("finalized_at");

-- CreateIndex
CREATE INDEX "orders_session_id_idx" ON "orders"("session_id");

-- CreateIndex
CREATE INDEX "order_items_order_id_idx" ON "order_items"("order_id");

-- CreateIndex
CREATE INDEX "ai_queue_status_id_idx" ON "ai_queue"("status", "id");

-- Datos base: la fila única de ajustes, con sus valores por defecto.
INSERT INTO "settings" (
    "id", "restaurant_name", "address", "schedule", "delivery_enabled",
    "min_delivery_cost_cents", "delivery_cost_mode", "ai_tone",
    "exchange_rate_bs_per_usd_cents", "exchange_rate_updated_at",
    "payment_bank", "payment_phone", "payment_id_number", "payment_holder",
    "welcome_menu_type", "welcome_menu_file_path", "welcome_menu_text",
    "created_at", "updated_at"
) VALUES (
    1, NULL, NULL, NULL, false,
    0, 'ask_operator', 'formal',
    NULL, NULL,
    NULL, NULL, NULL, NULL,
    NULL, NULL, NULL,
    CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
);

-- Datos base: las 3 preguntas frecuentes. La respuesta sale de settings.
INSERT INTO "faqs" ("key", "is_base", "question", "answer", "mode", "created_at", "updated_at") VALUES
    ('address', true, '¿Cuál es la dirección?', NULL, 'fixed_text', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('hours', true, '¿Cuál es el horario?', NULL, 'fixed_text', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('how_to_pay', true, '¿Cómo puedo pagar?', NULL, 'fixed_text', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- Datos base: los 14 mensajes configurables. El operador puede editar el texto.
INSERT INTO "configurable_messages" ("key", "text", "created_at", "updated_at") VALUES
    ('welcome', '¡Hola! Gracias por escribirnos. ¿En qué podemos ayudarte?', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('wait', 'Un momento, ya te atendemos.', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('session_expired', 'Tu conversación anterior caducó. ¡Hola de nuevo! ¿Qué deseas pedir hoy?', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('payment_review', 'Estamos revisando tu pago. Te avisamos en breve.', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('sorry_for_delay', 'Disculpa la demora. Ya te atendemos.', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('attending_you', 'Ya estamos atendiendo tu mensaje.', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('min_delivery_cost', 'El costo mínimo de envío es de {{valor}}.', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('notice_awaiting_payment', 'Tu pedido quedó registrado. Estamos esperando tu pago.', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('notice_payment_review', 'Recibimos tu comprobante. Estamos revisando el pago.', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('notice_payment_confirmed', 'Pago confirmado. Ya estamos preparando tu pedido.', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('notice_ready_pickup', 'Tu pedido está listo para retirar.', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('notice_on_the_way', 'Tu pedido está en camino.', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('notice_delivered', 'Tu pedido fue entregado. ¡Gracias por tu compra!', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('notice_cancelled', 'Tu pedido fue cancelado. Si tienes dudas, escríbenos.', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);
