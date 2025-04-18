
-- Table structure for _prisma_migrations
DROP TABLE IF EXISTS "_prisma_migrations" CASCADE;
CREATE TABLE "_prisma_migrations" (
  "id" character varying(36) NOT NULL,
  "checksum" character varying(64) NOT NULL,
  "finished_at" timestamp with time zone,
  "migration_name" character varying(255) NOT NULL,
  "logs" text,
  "rolled_back_at" timestamp with time zone,
  "started_at" timestamp with time zone NOT NULL,
  "applied_steps_count" integer NOT NULL
);

-- Data for _prisma_migrations
INSERT INTO "_prisma_migrations" VALUES ('7f6db6d4-4dfe-4002-a146-b94aa32ace25', 'f27809989f0f2235799b4e46cdee1ff6b4add1cd003518db0de9f986f4e533dc', Thu Jan 23 2025 17:16:48 GMT+0200 (South Africa Standard Time), '20250123112213_guest_role', NULL, NULL, Thu Jan 23 2025 17:16:47 GMT+0200 (South Africa Standard Time), 1);
INSERT INTO "_prisma_migrations" VALUES ('de68bc30-2afb-463c-b394-1e8c5ed5a6de', '5416590258c81e7e27ef7f07996d605a232a70b68da055dc9ce25e7ffe2a0b7d', Tue Feb 04 2025 15:23:27 GMT+0200 (South Africa Standard Time), '20250204102554_add_mobile_money_transactions', NULL, NULL, Tue Feb 04 2025 15:23:25 GMT+0200 (South Africa Standard Time), 1);
INSERT INTO "_prisma_migrations" VALUES ('b70dd4f4-aaf7-400c-bbf4-3bd7752f5b96', '6740fb1b286cb055b029cdc5890840b13cf937942ce8af44a0c5e62c6abec40a', Tue Feb 04 2025 15:23:29 GMT+0200 (South Africa Standard Time), '20250204103451_update_transaction_model', NULL, NULL, Tue Feb 04 2025 15:23:27 GMT+0200 (South Africa Standard Time), 1);
INSERT INTO "_prisma_migrations" VALUES ('c95693fa-8111-4618-a01b-a987ea3961b9', '271107f2242039cf5b07be990abff0b4ecf31d3e9f47958613a72b4825bb3099', Tue Feb 04 2025 15:23:31 GMT+0200 (South Africa Standard Time), '20250204123837_additional_user_info', NULL, NULL, Tue Feb 04 2025 15:23:29 GMT+0200 (South Africa Standard Time), 1);
INSERT INTO "_prisma_migrations" VALUES ('ec516b18-6e05-49b1-91d6-4ac54d72da98', '689fc00109f7a8e6acf7a88cbc93217c88e9718d1ad17f3ea217267faad92fcd', NULL, '20250204195408_banknames_and_sortcodes', 'A migration failed to apply. New migrations cannot be applied before the error is recovered from. Read more about how to resolve migration issues in a production database: https://pris.ly/d/migrate-resolve

Migration name: 20250204195408_banknames_and_sortcodes

Database error code: 23502

Database error:
ERROR: column "bankId" of relation "BankAccount" contains null values

DbError { severity: "ERROR", parsed_severity: Some(Error), code: SqlState(E23502), message: "column \"bankId\" of relation \"BankAccount\" contains null values", detail: None, hint: None, position: None, where_: None, schema: Some("public"), table: Some("BankAccount"), column: Some("bankId"), datatype: None, constraint: None, file: Some("tablecmds.c"), line: Some(6111), routine: Some("ATRewriteTable") }

   0: sql_schema_connector::apply_migration::apply_script
           with migration_name="20250204195408_banknames_and_sortcodes"
             at schema-engine\connectors\sql-schema-connector\src\apply_migration.rs:106
   1: schema_core::commands::apply_migrations::Applying migration
           with migration_name="20250204195408_banknames_and_sortcodes"
             at schema-engine\core\src\commands\apply_migrations.rs:91
   2: schema_core::state::ApplyMigrations
             at schema-engine\core\src\state.rs:226', Wed Feb 05 2025 10:36:14 GMT+0200 (South Africa Standard Time), Wed Feb 05 2025 10:28:06 GMT+0200 (South Africa Standard Time), 0);
INSERT INTO "_prisma_migrations" VALUES ('b6b83807-0dcf-4363-89a0-006aaaef7b71', '0d9bf932f9b6de4526025fb140082fc97c2b82bad4b1837a853a7b50aa7083e5', Wed Feb 05 2025 10:36:55 GMT+0200 (South Africa Standard Time), '20250204195408_banknames_and_sortcodes', NULL, NULL, Wed Feb 05 2025 10:36:54 GMT+0200 (South Africa Standard Time), 1);


-- Table structure for Transaction
DROP TABLE IF EXISTS "Transaction" CASCADE;
CREATE TABLE "Transaction" (
  "id" text NOT NULL,
  "referenceNumber" text NOT NULL,
  "phoneNumber" text,
  "amount" double precision NOT NULL,
  "status" text NOT NULL,
  "type" text NOT NULL,
  "rawResponse" text,
  "createdAt" timestamp without time zone NOT NULL,
  "updatedAt" timestamp without time zone NOT NULL
);

-- Data for Transaction
INSERT INTO "Transaction" VALUES ('TXN1738763254929X76FQ', 'CONT1738763254730FNGB3', '260977821128', 200, 'PENDING', 'MOBILE_MONEY', '{"amount":"200.00","currency":"ZMW","final_status":283,"order_id":"CONT1738763254730FNGB3","transaction_id":"a27b85ed-bdd8-474f-b51e-23e71774deba","payer_number":"260977821128","status_code":200,"status_message":null}', Wed Feb 05 2025 15:47:35 GMT+0200 (South Africa Standard Time), Wed Feb 05 2025 15:47:46 GMT+0200 (South Africa Standard Time));
INSERT INTO "Transaction" VALUES ('TXN1738748464420P3C4L', 'CONT1738748463131S0PXZ', '260971488377', 1, 'SUCCESS', 'MOBILE_MONEY', '{"amount":"1.00","currency":"ZMW","final_status":300,"order_id":"CONT1738748463131S0PXZ","transaction_id":"f050f450-1c47-4580-ab6a-fd97d07558e1","payer_number":"260971488377","status_code":200,"status_message":"success payment: Your transaction has been successfully processed"}', Wed Feb 05 2025 11:41:04 GMT+0200 (South Africa Standard Time), Wed Feb 05 2025 11:41:16 GMT+0200 (South Africa Standard Time));
INSERT INTO "Transaction" VALUES ('TXN1738994952526HYCIN', 'CONT1738994953003GJQMJ', '260950004400', 1, 'PENDING', 'MOBILE_MONEY', '{"amount":"1.00","currency":"ZMW","final_status":301,"order_id":"CONT1738994953003GJQMJ","transaction_id":"aecc4e9a-19c9-4ecb-bd7a-66151c130ff0","payer_number":"260950004400","status_code":200,"status_message":"System internal error."}', Sat Feb 08 2025 08:09:12 GMT+0200 (South Africa Standard Time), Sat Feb 08 2025 08:10:48 GMT+0200 (South Africa Standard Time));
INSERT INTO "Transaction" VALUES ('TXN1738926886460CPT71', 'CONT1738926885439ZC8WJ', '260962591106', 1, 'PENDING', 'MOBILE_MONEY', '{"amount":"1.00","currency":"ZMW","final_status":283,"order_id":"CONT1738926885439ZC8WJ","transaction_id":"fbb1c3c1-c262-4b37-aa29-bb77516e376d","payer_number":"260962591106","status_code":200,"status_message":"PENDING"}', Fri Feb 07 2025 13:14:46 GMT+0200 (South Africa Standard Time), Fri Feb 07 2025 13:15:09 GMT+0200 (South Africa Standard Time));
INSERT INTO "Transaction" VALUES ('TXN1738874501087V7HR1', 'CONT1738874500093C1585', '260977497594', 200, 'PENDING', 'MOBILE_MONEY', '{"amount":"200.00","currency":"ZMW","final_status":301,"order_id":"CONT1738874500093C1585","transaction_id":"ae75b1f1-0752-4e3b-8be8-fbc7d10abf96","payer_number":"260977497594","status_code":200,"status_message":"FAILED.TID: MP250206.2242.M84906, Dear Customer, you have insufficient funds to complete this transaction. Kindly top up and try again. Thank you.. Please try again later. Thank you."}', Thu Feb 06 2025 22:41:41 GMT+0200 (South Africa Standard Time), Thu Feb 06 2025 22:43:13 GMT+0200 (South Africa Standard Time));
INSERT INTO "Transaction" VALUES ('TXN17387660747741CV9P', 'CONT1738766067561R30QN', '260978980772', 200, 'PENDING', 'MOBILE_MONEY', '{"amount":"200.00","currency":"ZMW","final_status":303,"order_id":"CONT1738766067561R30QN","transaction_id":"ff8fafb5-4303-4ddb-b033-6a65b68c4029","payer_number":"260978980772","status_code":200,"status_message":"transaction still in pending  after 3 minutes of checking for the response"}', Wed Feb 05 2025 16:34:35 GMT+0200 (South Africa Standard Time), Wed Feb 05 2025 16:40:13 GMT+0200 (South Africa Standard Time));
INSERT INTO "Transaction" VALUES ('TXN1738748673933WSIMS', 'CONT1738748829586U8GXQ', '260978980500', 200, 'PENDING', 'MOBILE_MONEY', '{"amount":"200.00","currency":"ZMW","final_status":283,"order_id":"CONT1738748829586U8GXQ","transaction_id":"629e671a-709d-4a5b-898d-a608e500c204","payer_number":"260978980500","status_code":200,"status_message":null}', Wed Feb 05 2025 11:44:34 GMT+0200 (South Africa Standard Time), Wed Feb 05 2025 11:45:20 GMT+0200 (South Africa Standard Time));
INSERT INTO "Transaction" VALUES ('TXN17387659090298NJSX', 'CONT1738765908055L2RK9', '260978980772', 200, 'PENDING', 'MOBILE_MONEY', '{"amount":"200.00","currency":"ZMW","final_status":283,"order_id":"CONT1738765908055L2RK9","transaction_id":"eadb13db-687b-4b46-91bc-ef101949602f","payer_number":"260978980772","status_code":200,"status_message":null}', Wed Feb 05 2025 16:31:49 GMT+0200 (South Africa Standard Time), Wed Feb 05 2025 16:32:30 GMT+0200 (South Africa Standard Time));
INSERT INTO "Transaction" VALUES ('TXN1738748877225OO4VY', 'CONT1738748876239LH1RB', '260971488377', 200, 'PENDING', 'MOBILE_MONEY', '{"amount":"200.00","currency":"ZMW","final_status":283,"order_id":"CONT1738748876239LH1RB","transaction_id":"11953382-5e97-4670-a28e-ae18012ae899","payer_number":"260971488377","status_code":200,"status_message":null}', Wed Feb 05 2025 11:47:57 GMT+0200 (South Africa Standard Time), Wed Feb 05 2025 11:48:10 GMT+0200 (South Africa Standard Time));
INSERT INTO "Transaction" VALUES ('TXN1738995661544D0FUV', 'CONT17389956615488D04I', '260978980500', 1, 'PENDING', 'MOBILE_MONEY', '{"amount":"1.00","currency":"ZMW","final_status":301,"order_id":"CONT17389956615488D04I","transaction_id":"03529cea-8c62-4bcd-8861-6beefedb3d64","payer_number":"260978980500","status_code":200,"status_message":"FAILED.TID: MP250208.0821.D46780, Dear Customer, you have insufficient funds to complete this transaction. Kindly top up and try again. Thank you.. Please try again later. Thank you."}', Sat Feb 08 2025 08:21:01 GMT+0200 (South Africa Standard Time), Sat Feb 08 2025 08:21:27 GMT+0200 (South Africa Standard Time));
INSERT INTO "Transaction" VALUES ('TXN1738751563113WXIVU', 'CONT1738751718648D4N2Y', '260978980500', 200, 'PENDING', 'MOBILE_MONEY', '{"amount":"200.00","currency":"ZMW","final_status":283,"order_id":"CONT1738751718648D4N2Y","transaction_id":"8eec9d35-d6cf-4237-a660-bf5bf0e5edb4","payer_number":"260978980500","status_code":200,"status_message":null}', Wed Feb 05 2025 12:32:43 GMT+0200 (South Africa Standard Time), Wed Feb 05 2025 12:33:21 GMT+0200 (South Africa Standard Time));
INSERT INTO "Transaction" VALUES ('TXN1739376605531MJ5QE', 'CONT1739376604662LP0VC', '260978980620', 1, 'PENDING', 'MOBILE_MONEY', '{"amount":"1.00","currency":"ZMW","final_status":301,"order_id":"CONT1739376604662LP0VC","transaction_id":"f76b9b8d-8110-433a-9fb3-890ecef65e24","payer_number":"260978980620","status_code":200,"status_message":"FAILED.TID: MP250212.1810.H00227, Dear Customer, you have insufficient funds to complete this transaction. Kindly top up and try again. Thank you.. Please try again later. Thank you."}', Wed Feb 12 2025 18:10:05 GMT+0200 (South Africa Standard Time), Wed Feb 12 2025 18:33:11 GMT+0200 (South Africa Standard Time));
INSERT INTO "Transaction" VALUES ('TXN1738766016178ACYQG', 'CONT1738766015276BAHL6', '260978980500', 200, 'PENDING', 'MOBILE_MONEY', '{"amount":"200.00","currency":"ZMW","final_status":283,"order_id":"CONT1738766015276BAHL6","transaction_id":"4507d604-e24b-4f7c-b4e5-659e445e22a4","payer_number":"260978980500","status_code":200,"status_message":null}', Wed Feb 05 2025 16:33:36 GMT+0200 (South Africa Standard Time), Wed Feb 05 2025 16:33:55 GMT+0200 (South Africa Standard Time));
INSERT INTO "Transaction" VALUES ('TXN1738820350004YGVGX', 'CONT1738820504952W2V55', '260950004400', 1, 'SUCCESS', 'MOBILE_MONEY', '{"amount":"1.00","currency":"ZMW","final_status":300,"order_id":"CONT1738820504952W2V55","transaction_id":"e9673e04-b5d5-4e8f-ac7a-baa2dd06cfa8","payer_number":"260950004400","status_code":200,"status_message":"Success"}', Thu Feb 06 2025 07:39:10 GMT+0200 (South Africa Standard Time), Thu Feb 06 2025 07:39:25 GMT+0200 (South Africa Standard Time));
INSERT INTO "Transaction" VALUES ('TXN1738995686980UY4U7', 'CONT1738995685662QN8DE', '260962591106', 1, 'PENDING', 'MOBILE_MONEY', '{"amount":"1.00","currency":"ZMW","final_status":283,"order_id":"CONT1738995685662QN8DE","transaction_id":"12bf0e55-2a8e-4007-9ef0-c9d37163d88b","payer_number":"260962591106","status_code":200,"status_message":"PENDING"}', Sat Feb 08 2025 08:21:27 GMT+0200 (South Africa Standard Time), Sat Feb 08 2025 08:21:52 GMT+0200 (South Africa Standard Time));
INSERT INTO "Transaction" VALUES ('TXN1739019383700NHMNU', 'CONT17390193842344947B', '260978980500', 1, 'SUCCESS', 'MOBILE_MONEY', '{"amount":"1.00","currency":"ZMW","final_status":300,"order_id":"CONT17390193842344947B","transaction_id":"e11de799-65b8-4c6e-998e-b032a7359956","payer_number":"260978980500","status_code":200,"status_message":"success payment: Your transaction has been successfully processed"}', Sat Feb 08 2025 14:56:24 GMT+0200 (South Africa Standard Time), Sat Feb 08 2025 14:56:39 GMT+0200 (South Africa Standard Time));
INSERT INTO "Transaction" VALUES ('TXN1738926791456U7U8P', 'CONT1738926789811VGM4S', '260971488377', 1, 'PENDING', 'MOBILE_MONEY', '{"amount":"1.00","currency":"ZMW","final_status":283,"order_id":"CONT1738926789811VGM4S","transaction_id":"9b745bfe-8bf0-4837-8ca0-6ce4349b4d32","payer_number":"260971488377","status_code":200,"status_message":null}', Fri Feb 07 2025 13:13:11 GMT+0200 (South Africa Standard Time), Fri Feb 07 2025 13:14:23 GMT+0200 (South Africa Standard Time));
INSERT INTO "Transaction" VALUES ('TXN1738995726263J5ZGG', 'CONT1738995726826NYOUE', '260950004400', 1, 'PENDING', 'MOBILE_MONEY', '{"amount":"1.00","currency":"ZMW","final_status":301,"order_id":"CONT1738995726826NYOUE","transaction_id":"51561ad6-c5a6-4885-ab75-942f19622283","payer_number":"260950004400","status_code":200,"status_message":"System internal error."}', Sat Feb 08 2025 08:22:06 GMT+0200 (South Africa Standard Time), Sat Feb 08 2025 08:22:47 GMT+0200 (South Africa Standard Time));
INSERT INTO "Transaction" VALUES ('TXN1739467963583N9N8W', 'CONT1739467962738NTH2G', '260950230023', 1, 'PENDING', 'MOBILE_MONEY', '{"amount":"1.00","currency":"ZMW","final_status":289,"order_id":"CONT1739467962738NTH2G","transaction_id":"8281cde5-3636-4df3-84ae-a631c15b6130","payer_number":"260950230023","status_code":200,"status_message":"Receiver not registered."}', Thu Feb 13 2025 19:32:43 GMT+0200 (South Africa Standard Time), Thu Feb 13 2025 19:33:04 GMT+0200 (South Africa Standard Time));
INSERT INTO "Transaction" VALUES ('TXN1740819587938CG9OI', 'CONT1740819640174R7QOY', '260974808655', 200, 'SUCCESS', 'MOBILE_MONEY', '{"amount":"200.00","currency":"ZMW","final_status":300,"order_id":"CONT1740819640174R7QOY","transaction_id":"98e2bae9-081b-4484-a5ba-00c86f5ca96f","payer_number":"260974808655","status_code":200,"status_message":"success payment: Your transaction has been successfully processed"}', Sat Mar 01 2025 10:59:48 GMT+0200 (South Africa Standard Time), Sat Mar 01 2025 11:00:08 GMT+0200 (South Africa Standard Time));
INSERT INTO "Transaction" VALUES ('TXN17411722406873HZ7E', 'CONT17411722402825ZL32', '260978980291', 400, 'SUCCESS', 'MOBILE_MONEY', '{"amount":"400.00","currency":"ZMW","final_status":300,"order_id":"CONT17411722402825ZL32","transaction_id":"ad8cd73c-75d2-4a0b-9e5a-2418607e0933","payer_number":"260978980291","status_code":200,"status_message":"success payment: Your transaction has been successfully processed"}', Wed Mar 05 2025 12:57:21 GMT+0200 (South Africa Standard Time), Wed Mar 05 2025 12:57:31 GMT+0200 (South Africa Standard Time));
INSERT INTO "Transaction" VALUES ('TXN17397320988138O120', 'CONT173973209802704VY4', '260760051280', 200, 'PENDING', 'MOBILE_MONEY', '{"amount":"200.00","currency":"ZMW","final_status":301,"order_id":"CONT173973209802704VY4","transaction_id":"3729f82d-a065-4d17-bd7e-d3a9edac5092","payer_number":"260760051280","status_code":200,"status_message":"FAILED"}', Sun Feb 16 2025 20:54:59 GMT+0200 (South Africa Standard Time), Sun Feb 16 2025 21:06:17 GMT+0200 (South Africa Standard Time));
INSERT INTO "Transaction" VALUES ('TXN1740858482330DNBPY', 'CONT1740858482384ENEDH', '260975486668', 200, 'SUCCESS', 'MOBILE_MONEY', '{"amount":"200.00","currency":"ZMW","final_status":300,"order_id":"CONT1740858482384ENEDH","transaction_id":"e5d11489-c218-4ea0-9b23-6b320fcc5c4a","payer_number":"260975486668","status_code":200,"status_message":"success payment: Your transaction has been successfully processed"}', Sat Mar 01 2025 21:48:02 GMT+0200 (South Africa Standard Time), Sat Mar 01 2025 21:48:23 GMT+0200 (South Africa Standard Time));
INSERT INTO "Transaction" VALUES ('TXN17409994499505HHII', 'CONT1740999607608ZJDH9', '260978980500', 200, 'PENDING', 'MOBILE_MONEY', '{"message":"request received for processing successfully"}', Mon Mar 03 2025 12:57:30 GMT+0200 (South Africa Standard Time), Mon Mar 03 2025 12:57:30 GMT+0200 (South Africa Standard Time));
INSERT INTO "Transaction" VALUES ('TXN1739732882773MEZO3', 'CONT1739732881895LTG64', '260976854411', 200, 'SUCCESS', 'MOBILE_MONEY', '{"amount":"200.00","currency":"ZMW","final_status":300,"order_id":"CONT1739732881895LTG64","transaction_id":"a2084267-7ac1-4b84-afec-bea8424c1ea3","payer_number":"260976854411","status_code":200,"status_message":"success payment: Your transaction has been successfully processed"}', Sun Feb 16 2025 21:08:03 GMT+0200 (South Africa Standard Time), Sun Feb 16 2025 21:08:30 GMT+0200 (South Africa Standard Time));
INSERT INTO "Transaction" VALUES ('TXN1740503597356V1UC8', 'CONT17405035957349GNKR', '260974111199', 200, 'PENDING', 'MOBILE_MONEY', '{"message":"request received for processing successfully"}', Tue Feb 25 2025 19:13:17 GMT+0200 (South Africa Standard Time), Tue Feb 25 2025 19:13:17 GMT+0200 (South Africa Standard Time));
INSERT INTO "Transaction" VALUES ('TXN17408255443252WBP4', 'CONT1740825542632LF068', '260963042251', 200, 'SUCCESS', 'MOBILE_MONEY', '{"amount":"200.00","currency":"ZMW","final_status":300,"order_id":"CONT1740825542632LF068","transaction_id":"bb585c78-6331-4486-ab35-430881ecb2e1","payer_number":"260963042251","status_code":200,"status_message":"SUCCESSFUL"}', Sat Mar 01 2025 12:39:05 GMT+0200 (South Africa Standard Time), Sat Mar 01 2025 12:39:33 GMT+0200 (South Africa Standard Time));
INSERT INTO "Transaction" VALUES ('TXN17408273239323M334', 'CONT17408273235232QT8J', '260971488377', 1, 'PENDING', 'MOBILE_MONEY', '{"message":"request received for processing successfully"}', Sat Mar 01 2025 13:08:44 GMT+0200 (South Africa Standard Time), Sat Mar 01 2025 13:08:44 GMT+0200 (South Africa Standard Time));
INSERT INTO "Transaction" VALUES ('TXN1740552354842F53B7', 'CONT1740552355148MS8AH', '260971488377', 1, 'SUCCESS', 'MOBILE_MONEY', '{"amount":"1.00","currency":"ZMW","final_status":300,"order_id":"CONT1740552355148MS8AH","transaction_id":"ed19a1f7-833b-4d15-b19a-c60d3936226f","payer_number":"260971488377","status_code":200,"status_message":"success payment: Your transaction has been successfully processed"}', Wed Feb 26 2025 08:45:55 GMT+0200 (South Africa Standard Time), Wed Feb 26 2025 08:46:10 GMT+0200 (South Africa Standard Time));
INSERT INTO "Transaction" VALUES ('TXN1740562363967QDP3P', 'CONT1740562523840SLKJ9', '260978980500', 200, 'SUCCESS', 'MOBILE_MONEY', '{"amount":"200.00","currency":"ZMW","final_status":300,"order_id":"CONT1740562523840SLKJ9","transaction_id":"bba13486-eae2-4f47-b0d8-d101241d18e7","payer_number":"260978980500","status_code":200,"status_message":"Your transaction has been successfully processed"}', Wed Feb 26 2025 11:32:44 GMT+0200 (South Africa Standard Time), Wed Feb 26 2025 11:32:55 GMT+0200 (South Africa Standard Time));
INSERT INTO "Transaction" VALUES ('TXN1742903104837H7X2B', 'CONT17429031036493PH9M', '260979644504', 200, 'SUCCESS', 'MOBILE_MONEY', '{"amount":"200.00","currency":"ZMW","final_status":300,"order_id":"CONT17429031036493PH9M","transaction_id":"01e0fd1b-f99e-4210-9225-1b9b4235ca08","payer_number":"260979644504","status_code":200,"status_message":"Your transaction has been successfully processed"}', Tue Mar 25 2025 13:45:05 GMT+0200 (South Africa Standard Time), Tue Mar 25 2025 13:45:20 GMT+0200 (South Africa Standard Time));
INSERT INTO "Transaction" VALUES ('TXN17409994766498YYP5', 'CONT1740999634240LHH3J', '260978980500', 200, 'SUCCESS', 'MOBILE_MONEY', '{"amount":"200.00","currency":"ZMW","final_status":300,"order_id":"CONT1740999634240LHH3J","transaction_id":"d9d82ce4-c098-4566-8e45-fb8f4b981b28","payer_number":"260978980500","status_code":200,"status_message":"success payment: Your transaction has been successfully processed"}', Mon Mar 03 2025 12:57:56 GMT+0200 (South Africa Standard Time), Mon Mar 03 2025 12:58:07 GMT+0200 (South Africa Standard Time));
INSERT INTO "Transaction" VALUES ('TXN17408274574354NQTG', 'CONT1740827457294D47RW', '260971488377', 1, 'SUCCESS', 'MOBILE_MONEY', '{"amount":"1.00","currency":"ZMW","final_status":300,"order_id":"CONT1740827457294D47RW","transaction_id":"81b0455c-5093-40b5-a16e-36c3cfe507e0","payer_number":"260971488377","status_code":200,"status_message":"success payment: Your transaction has been successfully processed"}', Sat Mar 01 2025 13:10:57 GMT+0200 (South Africa Standard Time), Sat Mar 01 2025 13:11:13 GMT+0200 (South Africa Standard Time));
INSERT INTO "Transaction" VALUES ('TXN174082754869116RT4', 'CONT1740827548618G4DEQ', '260971488377', 1, 'PENDING', 'MOBILE_MONEY', '{"message":"request received for processing successfully"}', Sat Mar 01 2025 13:12:28 GMT+0200 (South Africa Standard Time), Sat Mar 01 2025 13:12:28 GMT+0200 (South Africa Standard Time));
INSERT INTO "Transaction" VALUES ('TXN17408422323372SQI6', 'CONT1740842231907ILGW3', '260962591106', 1, 'PENDING', 'MOBILE_MONEY', '{"message":"request received for processing successfully"}', Sat Mar 01 2025 17:17:12 GMT+0200 (South Africa Standard Time), Sat Mar 01 2025 17:17:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "Transaction" VALUES ('TXN1741360070263KR35A', 'CONT1741360069734U1TPT', '260977220657', 1, 'PENDING', 'MOBILE_MONEY', '{"amount":"1.00","currency":"ZMW","final_status":283,"order_id":"CONT1741360069734U1TPT","transaction_id":"e94de73e-6508-4b76-a4cc-155c280c5a09","payer_number":"260977220657","status_code":200,"status_message":"Awaiting Payment Confirmation"}', Fri Mar 07 2025 17:07:50 GMT+0200 (South Africa Standard Time), Fri Mar 07 2025 17:08:06 GMT+0200 (South Africa Standard Time));
INSERT INTO "Transaction" VALUES ('TXN17417629448674KHXN', 'CONT1741762944023N03BU', '260976854411', 400, 'SUCCESS', 'MOBILE_MONEY', '{"amount":"400.00","currency":"ZMW","final_status":300,"order_id":"CONT1741762944023N03BU","transaction_id":"c1236651-ba23-4f15-a826-74421efe8364","payer_number":"260976854411","status_code":200,"status_message":"success payment: Your transaction has been successfully processed"}', Wed Mar 12 2025 09:02:25 GMT+0200 (South Africa Standard Time), Wed Mar 12 2025 09:02:43 GMT+0200 (South Africa Standard Time));
INSERT INTO "Transaction" VALUES ('TXN17411846835658Y5M4', 'CONT1741184682257UDCSJ', '260971068133', 1, 'PENDING', 'MOBILE_MONEY', '{"amount":"1.00","currency":"ZMW","final_status":283,"order_id":"CONT1741184682257UDCSJ","transaction_id":"f840978f-a616-4ff4-b640-9a32dc41ce24","payer_number":"260971068133","status_code":200,"status_message":"Awaiting Payment Confirmation"}', Wed Mar 05 2025 16:24:43 GMT+0200 (South Africa Standard Time), Wed Mar 05 2025 16:25:04 GMT+0200 (South Africa Standard Time));
INSERT INTO "Transaction" VALUES ('TXN1742902997588L5L1T', 'CONT1742902996056XYKT2', '260979644504', 200, 'PENDING', 'MOBILE_MONEY', '{"amount":"200.00","currency":"ZMW","final_status":301,"order_id":"CONT1742902996056XYKT2","transaction_id":"105eca57-82f8-4818-ae0f-f7f71223fcde","payer_number":"260979644504","status_code":200,"status_message":"Wrong PIN entered. Forgot your PIN? To RESET it, dial *115#, select Account/PIN, then My PIN and Reset/Forgot PIN"}', Tue Mar 25 2025 13:43:17 GMT+0200 (South Africa Standard Time), Tue Mar 25 2025 13:43:48 GMT+0200 (South Africa Standard Time));
INSERT INTO "Transaction" VALUES ('TXN1743445926700FZ77L', 'CONT1743446131103TEGK2', '260978980500', 200, 'SUCCESS', 'MOBILE_MONEY', '{"amount":"200.00","currency":"ZMW","final_status":300,"order_id":"CONT1743446131103TEGK2","transaction_id":"9279f069-be8b-4662-b15d-35731ebcb3f2","payer_number":"260978980500","status_code":200,"status_message":"success payment: Your transaction has been successfully processed"}', Mon Mar 31 2025 20:32:07 GMT+0200 (South Africa Standard Time), Mon Mar 31 2025 20:32:36 GMT+0200 (South Africa Standard Time));
INSERT INTO "Transaction" VALUES ('TXN1744377236080CURXV', 'CONT1744377235236AEOV6', '260975486668', 400, 'SUCCESS', 'MOBILE_MONEY', '{"amount":"400.00","currency":"ZMW","final_status":300,"order_id":"CONT1744377235236AEOV6","transaction_id":"eeb751f6-90d3-4ddf-8025-0383c828acb3","payer_number":"260975486668","status_code":200,"status_message":"success payment: Your transaction has been successfully processed"}', Fri Apr 11 2025 15:13:56 GMT+0200 (South Africa Standard Time), Fri Apr 11 2025 15:14:13 GMT+0200 (South Africa Standard Time));


-- Table structure for Bank
DROP TABLE IF EXISTS "Bank" CASCADE;
CREATE TABLE "Bank" (
  "id" integer NOT NULL,
  "name" text NOT NULL,
  "sortCode" text NOT NULL,
  "isActive" boolean NOT NULL,
  "createdAt" timestamp without time zone NOT NULL,
  "updatedAt" timestamp without time zone NOT NULL
);

-- Data for Bank
INSERT INTO "Bank" VALUES (1, 'ZANACO', '010083', true, Wed Feb 05 2025 10:36:54 GMT+0200 (South Africa Standard Time), Wed Feb 05 2025 10:36:54 GMT+0200 (South Africa Standard Time));
INSERT INTO "Bank" VALUES (2, 'STANBIC BANK EAST PARK', '40094', true, Wed Feb 05 2025 10:42:42 GMT+0200 (South Africa Standard Time), Wed Feb 05 2025 10:42:42 GMT+0200 (South Africa Standard Time));


-- Table structure for GlobalSetting
DROP TABLE IF EXISTS "GlobalSetting" CASCADE;
CREATE TABLE "GlobalSetting" (
  "id" integer NOT NULL,
  "key" text NOT NULL,
  "value" text NOT NULL
);

-- Data for GlobalSetting
INSERT INTO "GlobalSetting" VALUES (15, 'monthlyContribution', '200');


-- Table structure for VerificationToken
DROP TABLE IF EXISTS "VerificationToken" CASCADE;
CREATE TABLE "VerificationToken" (
  "identifier" text NOT NULL,
  "token" text NOT NULL,
  "expires" timestamp without time zone NOT NULL
);


-- Table structure for KYC
DROP TABLE IF EXISTS "KYC" CASCADE;
CREATE TABLE "KYC" (
  "id" integer NOT NULL,
  "userId" integer NOT NULL,
  "status" text NOT NULL,
  "idType" text NOT NULL,
  "idNumber" text NOT NULL,
  "idImage" text NOT NULL,
  "employmentStatus" text NOT NULL,
  "employerName" text,
  "employmentDuration" text,
  "annualIncome" double precision NOT NULL,
  "payslips" ARRAY,
  "bankStatements" ARRAY,
  "additionalIncomeSources" jsonb,
  "verifiedDate" timestamp without time zone,
  "rejectedDate" timestamp without time zone,
  "createdAt" timestamp without time zone NOT NULL,
  "updatedAt" timestamp without time zone NOT NULL
);

-- Data for KYC
INSERT INTO "KYC" VALUES (1, 1, 'APPROVED', 'nationalId', '331548/67/1', 'https://utfs.io/f/NyYlP6Lagevk1eEhhJdJjl3fhzAkoH8BxdvQeE6r9y52n4Sm', 'employed', 'ZSIC Life Plc', '2-5', 300000, https://utfs.io/f/NyYlP6Lagevk5sixzjgt3YgkmNaKi1hvecEflQMny7wrGFqS, https://utfs.io/f/NyYlP6Lagevkfoc1yiUjWsUn0NEcBYqH4ZImbKxXprDa8hzO, NULL, Tue Feb 04 2025 16:05:20 GMT+0200 (South Africa Standard Time), NULL, Sat Jan 25 2025 20:13:10 GMT+0200 (South Africa Standard Time), Tue Feb 04 2025 16:05:20 GMT+0200 (South Africa Standard Time));


-- Table structure for Dependent
DROP TABLE IF EXISTS "Dependent" CASCADE;
CREATE TABLE "Dependent" (
  "id" integer NOT NULL,
  "userId" integer NOT NULL,
  "dependentMemberId" text NOT NULL,
  "firstName" text NOT NULL,
  "lastName" text NOT NULL,
  "nrcPassportBirthRecordNumber" text NOT NULL,
  "nrcPassportBirthRecordImage" text,
  "relationship" text NOT NULL,
  "residentialAddress" text NOT NULL,
  "gender" text NOT NULL,
  "dob" timestamp without time zone NOT NULL,
  "primaryContact" text,
  "email" text
);

-- Data for Dependent
INSERT INTO "Dependent" VALUES (1, 2, 'DEP956756', 'Annastasia', 'Masheke', 'TBD', '', 'Child', 'Same as guardian', 'Female', Mon Apr 20 2009 00:00:00 GMT+0200 (South Africa Standard Time), '', '');
INSERT INTO "Dependent" VALUES (17, 2, 'DEP675778', 'Erick', 'Masheke ', 'ZMB0004888392', 'https://utfs.io/f/NyYlP6LagevkLNtbNIMjfWS0sItqUYmPbBJEcpTgdvGQkl3X', 'Child', 'Plot number: 724/855, Kasengele, Kafue.', 'Male', Thu Dec 15 2011 00:00:00 GMT+0200 (South Africa Standard Time), '0979791153', 'mashekeg1978@gmail.com');
INSERT INTO "Dependent" VALUES (19, 2, 'DEP17365', 'Neli ', 'Phiri', '114129/18/1', 'https://utfs.io/f/NyYlP6Lagevk72i82wDaproBbsjtZE8WRKxTyH6AngLzcF4O', 'Spouse', 'Plot number: 724/855, Kasengele, Kafue.', 'Female', Tue Sep 28 1976 00:00:00 GMT+0200 (South Africa Standard Time), '0772127726', 'rahil2015@yahoo.com');
INSERT INTO "Dependent" VALUES (20, 2, 'DEP444871', 'Hillary ', 'Masheke ', '277006/18/1', 'https://utfs.io/f/NyYlP6LagevkyVDFswb38lWLqx61IcfvJTKzZMkhDoubpHwQ', 'Child', 'Plot number: 724/855, Kasengele, Kafue.', 'Male', Sat Jul 05 2003 00:00:00 GMT+0200 (South Africa Standard Time), '0771313727', 'gemex.zambialtd@gmail.com');
INSERT INTO "Dependent" VALUES (22, 3, 'DEP56629', 'Loveness', 'Mwansa', '445522/11/1', 'https://utfs.io/f/NyYlP6LagevkHzWYT3Gl1NVSkL6UIMiyPewt8EqFfJBT4s5K', 'Spouse', 'Lusaka', 'Male', Tue Jan 21 2025 00:00:00 GMT+0200 (South Africa Standard Time), '0971488378', 'teacher@teacher.com');
INSERT INTO "Dependent" VALUES (23, 1, 'DEP309112', 'Charity', 'Zunduna', '912089/11/1', 'https://utfs.io/f/NyYlP6Lagevk9l7gKEAuhysdM1TX8jDU2xiRWSrGqEl5La3V', 'Spouse', 'A2409 KWAMWENA, LUSAKA', 'Female', Thu Jan 12 1984 02:00:00 GMT+0200 (South Africa Standard Time), '+260953016829', 'charity.zunduna@gmail.com');
INSERT INTO "Dependent" VALUES (24, 1, 'DEP997031', 'Wana', 'Masua', 'LUS/3977/2011', 'https://utfs.io/f/NyYlP6LagevkaFGRxQ26q596UT7csNZ4VEzCbOyPovwexSjd', 'Child', 'A2409 KWAMWENA, LUSAKA', 'Male', Sun Feb 21 2010 02:00:00 GMT+0200 (South Africa Standard Time), '+260968980500', 'wana.masua2@gmail.com');
INSERT INTO "Dependent" VALUES (25, 1, 'DEP726438', 'Zangi', 'Masua', '1476', 'https://utfs.io/f/NyYlP6Lagevk1hLLOOUdJjl3fhzAkoH8BxdvQeE6r9y52n4S', 'Child', 'A2409 KWAMWENA, LUSAKA', 'Male', Mon Aug 19 2013 02:00:00 GMT+0200 (South Africa Standard Time), '+260950004400', 'zangi.masua@gmail.com');
INSERT INTO "Dependent" VALUES (27, 1, 'DEP363398', 'Catherine', 'Masua', '1234', 'https://utfs.io/f/NyYlP6Lagevk6hFTiFsn3hNOLIEGcSRPMWB8vkTDyXsQYoAF', 'Child', 'A2409 KWAMWENA, LUSAKA', 'Female', Mon Oct 05 2015 02:00:00 GMT+0200 (South Africa Standard Time), '+260950004400', 'catherine.masua@gmail.com');


-- Table structure for MobileMoneyAccount
DROP TABLE IF EXISTS "MobileMoneyAccount" CASCADE;
CREATE TABLE "MobileMoneyAccount" (
  "id" integer NOT NULL,
  "userId" integer NOT NULL,
  "network" text NOT NULL,
  "accountNumber" text NOT NULL
);

-- Data for MobileMoneyAccount
INSERT INTO "MobileMoneyAccount" VALUES (1, 2, 'Airtel', '0978980500');
INSERT INTO "MobileMoneyAccount" VALUES (3, 1, 'Zamtel', '0950004400');
INSERT INTO "MobileMoneyAccount" VALUES (2, 1, 'MTN', '0961166744');
INSERT INTO "MobileMoneyAccount" VALUES (4, 2, 'Airtel', '0979791153');
INSERT INTO "MobileMoneyAccount" VALUES (5, 5, 'Airtel', '0979644504');


-- Table structure for LoanCategory
DROP TABLE IF EXISTS "LoanCategory" CASCADE;
CREATE TABLE "LoanCategory" (
  "id" integer NOT NULL,
  "name" text NOT NULL
);

-- Data for LoanCategory
INSERT INTO "LoanCategory" VALUES (1, 'Personal Loans');
INSERT INTO "LoanCategory" VALUES (2, 'Business Loans');


-- Table structure for Loan
DROP TABLE IF EXISTS "Loan" CASCADE;
CREATE TABLE "Loan" (
  "id" integer NOT NULL,
  "categoryId" integer NOT NULL,
  "name" text NOT NULL,
  "amount" double precision NOT NULL,
  "duration" integer NOT NULL,
  "percentage" double precision NOT NULL,
  "description" text
);

-- Data for Loan
INSERT INTO "Loan" VALUES (1, 1, 'Personal Loan ', 5000, 12, 5.5, 'Basic personal loan for small expenses');
INSERT INTO "Loan" VALUES (2, 1, 'Education Loan', 15000, 24, 6.5, 'Premium personal loan for larger expenses');
INSERT INTO "Loan" VALUES (3, 2, 'Business Loan', 25000, 36, 7.5, 'Loan for new business ventures');


-- Table structure for LoanApplication
DROP TABLE IF EXISTS "LoanApplication" CASCADE;
CREATE TABLE "LoanApplication" (
  "id" integer NOT NULL,
  "userId" integer NOT NULL,
  "loanId" integer NOT NULL,
  "loanType" text NOT NULL,
  "amount" double precision NOT NULL,
  "duration" integer NOT NULL,
  "purpose" text NOT NULL,
  "status" text NOT NULL,
  "applicationDate" timestamp without time zone NOT NULL,
  "approvedById" integer,
  "approvedAt" timestamp without time zone,
  "notes" text,
  "creditRatingId" integer,
  "amountPaid" double precision NOT NULL,
  "remainingBalance" double precision NOT NULL,
  "lastPaymentDate" timestamp without time zone
);


-- Table structure for CreditRating
DROP TABLE IF EXISTS "CreditRating" CASCADE;
CREATE TABLE "CreditRating" (
  "id" integer NOT NULL,
  "userId" integer NOT NULL,
  "ratingLevel" text NOT NULL,
  "incomeProof" bytea,
  "salaryAmount" double precision,
  "salaryDeductions" jsonb,
  "rentalIncome" double precision,
  "rentalAgreement" bytea,
  "otherIncome" double precision,
  "otherIncomeProof" bytea,
  "ratingDate" timestamp without time zone NOT NULL,
  "lastUpdated" timestamp without time zone NOT NULL,
  "contributionScore" boolean NOT NULL,
  "score" integer NOT NULL
);

-- Data for CreditRating
INSERT INTO "CreditRating" VALUES (87, 11, 'Very Poor', NULL, NULL, NULL, NULL, NULL, NULL, NULL, Tue Feb 04 2025 12:53:31 GMT+0200 (South Africa Standard Time), Tue Feb 04 2025 14:55:10 GMT+0200 (South Africa Standard Time), true, 35);
INSERT INTO "CreditRating" VALUES (83, 10, 'Very Poor', NULL, NULL, NULL, NULL, NULL, NULL, NULL, Tue Feb 04 2025 12:04:32 GMT+0200 (South Africa Standard Time), Fri Apr 11 2025 15:15:29 GMT+0200 (South Africa Standard Time), true, 112);
INSERT INTO "CreditRating" VALUES (91, 7, 'Very Poor', NULL, NULL, NULL, NULL, NULL, NULL, NULL, Tue Feb 04 2025 14:07:15 GMT+0200 (South Africa Standard Time), Tue Mar 11 2025 18:35:59 GMT+0200 (South Africa Standard Time), true, 102);
INSERT INTO "CreditRating" VALUES (294, 16, 'Very Poor', NULL, NULL, NULL, NULL, NULL, NULL, NULL, Sun Feb 16 2025 20:33:24 GMT+0200 (South Africa Standard Time), Wed Mar 12 2025 08:53:35 GMT+0200 (South Africa Standard Time), true, 35);
INSERT INTO "CreditRating" VALUES (2, 2, 'No History', NULL, NULL, NULL, NULL, NULL, NULL, NULL, Fri Jan 24 2025 09:36:58 GMT+0200 (South Africa Standard Time), Wed Mar 19 2025 11:09:00 GMT+0200 (South Africa Standard Time), true, 0);
INSERT INTO "CreditRating" VALUES (120, 13, 'Very Poor', NULL, NULL, NULL, NULL, NULL, NULL, NULL, Wed Feb 05 2025 10:49:01 GMT+0200 (South Africa Standard Time), Wed Mar 05 2025 12:54:24 GMT+0200 (South Africa Standard Time), true, 37);
INSERT INTO "CreditRating" VALUES (191, 9, 'No History', NULL, NULL, NULL, NULL, NULL, NULL, NULL, Thu Feb 06 2025 22:39:31 GMT+0200 (South Africa Standard Time), Fri Feb 07 2025 15:09:15 GMT+0200 (South Africa Standard Time), true, 0);
INSERT INTO "CreditRating" VALUES (32, 3, 'No History', NULL, NULL, NULL, NULL, NULL, NULL, NULL, Sat Jan 25 2025 08:34:33 GMT+0200 (South Africa Standard Time), Mon Jan 27 2025 12:26:45 GMT+0200 (South Africa Standard Time), true, 0);
INSERT INTO "CreditRating" VALUES (59, 4, 'No History', NULL, NULL, NULL, NULL, NULL, NULL, NULL, Fri Jan 31 2025 11:33:34 GMT+0200 (South Africa Standard Time), Fri Jan 31 2025 11:41:34 GMT+0200 (South Africa Standard Time), true, 0);
INSERT INTO "CreditRating" VALUES (350, 15, 'No History', NULL, NULL, NULL, NULL, NULL, NULL, NULL, Sat Mar 01 2025 10:37:50 GMT+0200 (South Africa Standard Time), Sat Mar 01 2025 10:59:19 GMT+0200 (South Africa Standard Time), true, 0);
INSERT INTO "CreditRating" VALUES (100, 5, 'Very Poor', NULL, NULL, NULL, NULL, NULL, NULL, NULL, Wed Feb 05 2025 04:58:36 GMT+0200 (South Africa Standard Time), Tue Mar 25 2025 13:45:36 GMT+0200 (South Africa Standard Time), true, 110);
INSERT INTO "CreditRating" VALUES (250, 14, 'Very Poor', NULL, NULL, NULL, NULL, NULL, NULL, NULL, Wed Feb 12 2025 18:26:32 GMT+0200 (South Africa Standard Time), Wed Mar 26 2025 11:22:26 GMT+0200 (South Africa Standard Time), true, 75);
INSERT INTO "CreditRating" VALUES (108, 12, 'Very Poor', NULL, NULL, NULL, NULL, NULL, NULL, NULL, Wed Feb 05 2025 09:31:20 GMT+0200 (South Africa Standard Time), Wed Feb 05 2025 14:20:56 GMT+0200 (South Africa Standard Time), true, 35);
INSERT INTO "CreditRating" VALUES (75, 8, 'No History', NULL, NULL, NULL, NULL, NULL, NULL, NULL, Mon Feb 03 2025 19:44:58 GMT+0200 (South Africa Standard Time), Mon Feb 03 2025 20:28:21 GMT+0200 (South Africa Standard Time), true, 0);
INSERT INTO "CreditRating" VALUES (80, 6, 'No History', NULL, NULL, NULL, NULL, NULL, NULL, NULL, Tue Feb 04 2025 02:11:45 GMT+0200 (South Africa Standard Time), Tue Feb 04 2025 02:11:45 GMT+0200 (South Africa Standard Time), true, 0);
INSERT INTO "CreditRating" VALUES (431, 22, 'No History', NULL, NULL, NULL, NULL, NULL, NULL, NULL, Fri Mar 07 2025 17:03:01 GMT+0200 (South Africa Standard Time), Fri Mar 07 2025 17:45:16 GMT+0200 (South Africa Standard Time), true, 0);
INSERT INTO "CreditRating" VALUES (1, 1, 'Very Poor', NULL, NULL, NULL, NULL, NULL, NULL, NULL, Fri Jan 24 2025 08:22:07 GMT+0200 (South Africa Standard Time), Thu Apr 03 2025 08:54:04 GMT+0200 (South Africa Standard Time), true, 351);


-- Table structure for LoanDisbursement
DROP TABLE IF EXISTS "LoanDisbursement" CASCADE;
CREATE TABLE "LoanDisbursement" (
  "id" integer NOT NULL,
  "loanApplicationId" integer NOT NULL,
  "amountDisbursed" double precision NOT NULL,
  "disbursementDate" timestamp without time zone NOT NULL,
  "approvedById" integer NOT NULL,
  "otpSent" text,
  "status" text NOT NULL
);


-- Table structure for AccountTransaction
DROP TABLE IF EXISTS "AccountTransaction" CASCADE;
CREATE TABLE "AccountTransaction" (
  "id" integer NOT NULL,
  "userId" integer NOT NULL,
  "transactionTypeId" integer NOT NULL,
  "amount" double precision NOT NULL,
  "transactionDate" timestamp without time zone NOT NULL,
  "referenceNumber" text NOT NULL,
  "loanApplicationId" integer
);

-- Data for AccountTransaction
INSERT INTO "AccountTransaction" VALUES (1, 1, 1, 200, Fri Jan 24 2025 12:07:49 GMT+0200 (South Africa Standard Time), 'CONT-1737713269507-ux4rvg4v0', NULL);
INSERT INTO "AccountTransaction" VALUES (3, 1, 3, 1000, Wed Mar 20 2024 02:00:00 GMT+0200 (South Africa Standard Time), 'CONT1738611900892927', NULL);
INSERT INTO "AccountTransaction" VALUES (4, 2, 3, 500, Fri Mar 22 2024 02:00:00 GMT+0200 (South Africa Standard Time), 'CONT1738611908251336', NULL);
INSERT INTO "AccountTransaction" VALUES (5, 2, 3, 4350, Sat Jan 25 2025 02:00:00 GMT+0200 (South Africa Standard Time), 'CONT1738615310806211', NULL);
INSERT INTO "AccountTransaction" VALUES (6, 4, 3, 1300, Sun Jan 26 2025 02:00:00 GMT+0200 (South Africa Standard Time), 'CONT1738615319909709', NULL);
INSERT INTO "AccountTransaction" VALUES (7, 5, 3, 1150, Mon Jan 27 2025 02:00:00 GMT+0200 (South Africa Standard Time), 'CONT1738615326453273', NULL);
INSERT INTO "AccountTransaction" VALUES (8, 3, 3, 7250, Tue Jan 28 2025 02:00:00 GMT+0200 (South Africa Standard Time), 'CONT1738615332895873', NULL);
INSERT INTO "AccountTransaction" VALUES (9, 6, 3, 5570, Wed Jan 29 2025 02:00:00 GMT+0200 (South Africa Standard Time), 'CONT1738615342885910', NULL);
INSERT INTO "AccountTransaction" VALUES (10, 8, 3, 5100, Thu Jan 30 2025 02:00:00 GMT+0200 (South Africa Standard Time), 'CONT1738615348512663', NULL);
INSERT INTO "AccountTransaction" VALUES (11, 2, 3, 300, Sat Jan 25 2025 02:00:00 GMT+0200 (South Africa Standard Time), 'CONT1738616317430349', NULL);
INSERT INTO "AccountTransaction" VALUES (12, 4, 3, 250, Sun Jan 26 2025 02:00:00 GMT+0200 (South Africa Standard Time), 'CONT1738616328376213', NULL);
INSERT INTO "AccountTransaction" VALUES (13, 5, 3, 750, Mon Jan 27 2025 02:00:00 GMT+0200 (South Africa Standard Time), 'CONT1738616333620972', NULL);
INSERT INTO "AccountTransaction" VALUES (14, 3, 3, 320, Tue Jan 28 2025 02:00:00 GMT+0200 (South Africa Standard Time), 'CONT1738616341029762', NULL);
INSERT INTO "AccountTransaction" VALUES (15, 6, 3, 220, Wed Jan 29 2025 02:00:00 GMT+0200 (South Africa Standard Time), 'CONT1738616347146566', NULL);
INSERT INTO "AccountTransaction" VALUES (16, 8, 3, 400, Thu Jan 30 2025 02:00:00 GMT+0200 (South Africa Standard Time), 'CONT1738616353709634', NULL);
INSERT INTO "AccountTransaction" VALUES (19, 9, 3, 1400, Mon Jan 27 2025 02:00:00 GMT+0200 (South Africa Standard Time), 'CONT1738649789836477', NULL);
INSERT INTO "AccountTransaction" VALUES (20, 5, 3, 2500, Tue Jan 28 2025 02:00:00 GMT+0200 (South Africa Standard Time), 'CONT1738649793004353', NULL);
INSERT INTO "AccountTransaction" VALUES (21, 3, 3, 400, Wed Jan 29 2025 02:00:00 GMT+0200 (South Africa Standard Time), 'CONT1738649796105532', NULL);
INSERT INTO "AccountTransaction" VALUES (22, 6, 3, 300, Thu Jan 30 2025 02:00:00 GMT+0200 (South Africa Standard Time), 'CONT1738649799165796', NULL);
INSERT INTO "AccountTransaction" VALUES (23, 8, 3, 250, Fri Jan 31 2025 02:00:00 GMT+0200 (South Africa Standard Time), 'CONT1738649802212063', NULL);
INSERT INTO "AccountTransaction" VALUES (24, 2, 3, 500, Sat Jan 25 2025 02:00:00 GMT+0200 (South Africa Standard Time), 'CONT1738650226918355', NULL);
INSERT INTO "AccountTransaction" VALUES (25, 4, 3, 700, Sun Jan 26 2025 02:00:00 GMT+0200 (South Africa Standard Time), 'CONT1738650233049710', NULL);
INSERT INTO "AccountTransaction" VALUES (26, 9, 3, 1400, Mon Jan 27 2025 02:00:00 GMT+0200 (South Africa Standard Time), 'CONT1738650236398335', NULL);
INSERT INTO "AccountTransaction" VALUES (27, 5, 3, 2500, Tue Jan 28 2025 02:00:00 GMT+0200 (South Africa Standard Time), 'CONT1738650239742656', NULL);
INSERT INTO "AccountTransaction" VALUES (28, 3, 3, 400, Wed Jan 29 2025 02:00:00 GMT+0200 (South Africa Standard Time), 'CONT1738650243113605', NULL);
INSERT INTO "AccountTransaction" VALUES (29, 6, 3, 300, Thu Jan 30 2025 02:00:00 GMT+0200 (South Africa Standard Time), 'CONT1738650246379194', NULL);
INSERT INTO "AccountTransaction" VALUES (30, 8, 3, 250, Fri Jan 31 2025 02:00:00 GMT+0200 (South Africa Standard Time), 'CONT1738650249947839', NULL);
INSERT INTO "AccountTransaction" VALUES (31, 2, 3, 500, Sat Jan 25 2025 02:00:00 GMT+0200 (South Africa Standard Time), 'CONT1738652536690352', NULL);
INSERT INTO "AccountTransaction" VALUES (32, 4, 3, 300, Sun Jan 26 2025 02:00:00 GMT+0200 (South Africa Standard Time), 'CONT1738652542290109', NULL);
INSERT INTO "AccountTransaction" VALUES (33, 9, 3, 400, Mon Jan 27 2025 02:00:00 GMT+0200 (South Africa Standard Time), 'CONT1738652545607290', NULL);
INSERT INTO "AccountTransaction" VALUES (34, 5, 3, 700, Tue Jan 28 2025 02:00:00 GMT+0200 (South Africa Standard Time), 'CONT1738652548650238', NULL);
INSERT INTO "AccountTransaction" VALUES (35, 3, 3, 2500, Wed Jan 29 2025 02:00:00 GMT+0200 (South Africa Standard Time), 'CONT1738652551710365', NULL);
INSERT INTO "AccountTransaction" VALUES (36, 6, 3, 1300, Thu Jan 30 2025 02:00:00 GMT+0200 (South Africa Standard Time), 'CONT1738652557033120', NULL);
INSERT INTO "AccountTransaction" VALUES (37, 8, 3, 560, Fri Jan 31 2025 02:00:00 GMT+0200 (South Africa Standard Time), 'CONT1738652562316652', NULL);
INSERT INTO "AccountTransaction" VALUES (38, 4, 3, 400, Fri Jan 24 2025 02:00:00 GMT+0200 (South Africa Standard Time), 'CONT1738655104519681', NULL);
INSERT INTO "AccountTransaction" VALUES (39, 5, 3, 200, Fri Jan 24 2025 02:00:00 GMT+0200 (South Africa Standard Time), 'CONT1738655104589786', NULL);
INSERT INTO "AccountTransaction" VALUES (40, 6, 3, 200, Fri Jan 24 2025 02:00:00 GMT+0200 (South Africa Standard Time), 'CONT1738655104626924', NULL);
INSERT INTO "AccountTransaction" VALUES (41, 10, 3, 200, Fri Jan 24 2025 02:00:00 GMT+0200 (South Africa Standard Time), 'CONT1738661396709847', NULL);
INSERT INTO "AccountTransaction" VALUES (42, 11, 3, 200, Fri Jan 24 2025 02:00:00 GMT+0200 (South Africa Standard Time), 'CONT1738672125107296', NULL);
INSERT INTO "AccountTransaction" VALUES (43, 12, 3, 200, Fri Jan 24 2025 02:00:00 GMT+0200 (South Africa Standard Time), 'CONT1738745173508754', NULL);
INSERT INTO "AccountTransaction" VALUES (44, 13, 3, 200, Fri Jan 24 2025 02:00:00 GMT+0200 (South Africa Standard Time), 'CONT1738745173547422', NULL);
INSERT INTO "AccountTransaction" VALUES (45, 7, 1, 1, Wed Feb 05 2025 11:41:18 GMT+0200 (South Africa Standard Time), 'CONT-1738748478783-4svtmragu', NULL);
INSERT INTO "AccountTransaction" VALUES (46, 8, 3, 200, Fri Jan 24 2025 02:00:00 GMT+0200 (South Africa Standard Time), 'CONT1738820100379442', NULL);
INSERT INTO "AccountTransaction" VALUES (47, 1, 1, 1, Thu Feb 06 2025 07:39:26 GMT+0200 (South Africa Standard Time), 'CONT-1738820366506-66926f1b9', NULL);
INSERT INTO "AccountTransaction" VALUES (48, 1, 1, 1, Sat Feb 08 2025 14:56:39 GMT+0200 (South Africa Standard Time), 'CONT-1739019399563-ld4gih7j5', NULL);
INSERT INTO "AccountTransaction" VALUES (49, 1, 1, 1, Sat Feb 08 2025 14:56:40 GMT+0200 (South Africa Standard Time), 'CONT-1739019400083-cf6jsajn0', NULL);
INSERT INTO "AccountTransaction" VALUES (50, 14, 3, 200, Fri Jan 24 2025 02:00:00 GMT+0200 (South Africa Standard Time), 'CONT1739377853596512', NULL);
INSERT INTO "AccountTransaction" VALUES (51, 16, 1, 200, Sun Feb 16 2025 21:08:31 GMT+0200 (South Africa Standard Time), 'CONT-1739732911253-qw2k8mogs', NULL);
INSERT INTO "AccountTransaction" VALUES (52, 7, 1, 1, Wed Feb 26 2025 08:46:11 GMT+0200 (South Africa Standard Time), 'CONT-1740552371551-0pc5kqmn5', NULL);
INSERT INTO "AccountTransaction" VALUES (53, 1, 1, 200, Wed Feb 26 2025 11:32:56 GMT+0200 (South Africa Standard Time), 'CONT-1740562376712-sbwxwnsxx', NULL);
INSERT INTO "AccountTransaction" VALUES (54, 15, 1, 200, Sat Mar 01 2025 11:00:07 GMT+0200 (South Africa Standard Time), 'CONT-1740819607527-jmjo1x5ba', NULL);
INSERT INTO "AccountTransaction" VALUES (55, 15, 1, 200, Sat Mar 01 2025 11:00:08 GMT+0200 (South Africa Standard Time), 'CONT-1740819608477-td67ueql7', NULL);
INSERT INTO "AccountTransaction" VALUES (56, 15, 1, 200, Sat Mar 01 2025 11:00:09 GMT+0200 (South Africa Standard Time), 'CONT-1740819609157-zsp0g6fhr', NULL);
INSERT INTO "AccountTransaction" VALUES (57, 5, 1, 200, Sat Mar 01 2025 12:39:31 GMT+0200 (South Africa Standard Time), 'CONT-1740825571452-64vll76mo', NULL);
INSERT INTO "AccountTransaction" VALUES (58, 5, 1, 200, Sat Mar 01 2025 12:39:32 GMT+0200 (South Africa Standard Time), 'CONT-1740825572537-o8tif69pv', NULL);
INSERT INTO "AccountTransaction" VALUES (59, 5, 1, 200, Sat Mar 01 2025 12:39:33 GMT+0200 (South Africa Standard Time), 'CONT-1740825573235-71lmej9rq', NULL);
INSERT INTO "AccountTransaction" VALUES (60, 5, 1, 200, Sat Mar 01 2025 12:39:33 GMT+0200 (South Africa Standard Time), 'CONT-1740825573696-je03wqdf9', NULL);
INSERT INTO "AccountTransaction" VALUES (61, 5, 1, 200, Sat Mar 01 2025 12:39:34 GMT+0200 (South Africa Standard Time), 'CONT-1740825574409-0hbp2gry0', NULL);
INSERT INTO "AccountTransaction" VALUES (62, 7, 1, 1, Sat Mar 01 2025 13:11:13 GMT+0200 (South Africa Standard Time), 'CONT-1740827473945-tw6uztj8s', NULL);
INSERT INTO "AccountTransaction" VALUES (63, 10, 1, 200, Sat Mar 01 2025 21:48:24 GMT+0200 (South Africa Standard Time), 'CONT-1740858504360-jkbji4ohq', NULL);
INSERT INTO "AccountTransaction" VALUES (64, 14, 3, 200, Wed Feb 26 2025 02:00:00 GMT+0200 (South Africa Standard Time), 'CONT1740935130823575', NULL);
INSERT INTO "AccountTransaction" VALUES (65, 14, 3, 200, Sat Jan 25 2025 02:00:00 GMT+0200 (South Africa Standard Time), 'CONT1740935377636423', NULL);
INSERT INTO "AccountTransaction" VALUES (66, 1, 1, 200, Mon Mar 03 2025 12:58:08 GMT+0200 (South Africa Standard Time), 'CONT-1740999488070-s21661bk8', NULL);
INSERT INTO "AccountTransaction" VALUES (67, 13, 1, 400, Wed Mar 05 2025 12:57:32 GMT+0200 (South Africa Standard Time), 'CONT-1741172252219-nsbhdsd1v', NULL);
INSERT INTO "AccountTransaction" VALUES (68, 16, 1, 400, Wed Mar 12 2025 09:02:43 GMT+0200 (South Africa Standard Time), 'CONT-1741762963970-z0q1u4z7y', NULL);
INSERT INTO "AccountTransaction" VALUES (69, 16, 1, 400, Wed Mar 12 2025 09:02:44 GMT+0200 (South Africa Standard Time), 'CONT-1741762963948-rpoaew3a1', NULL);
INSERT INTO "AccountTransaction" VALUES (70, 16, 1, 400, Wed Mar 12 2025 09:02:44 GMT+0200 (South Africa Standard Time), 'CONT-1741762964023-979jmwo6k', NULL);
INSERT INTO "AccountTransaction" VALUES (71, 5, 1, 200, Tue Mar 25 2025 13:45:21 GMT+0200 (South Africa Standard Time), 'CONT-1742903121504-60c2jja9l', NULL);
INSERT INTO "AccountTransaction" VALUES (72, 1, 1, 200, Mon Mar 31 2025 20:32:33 GMT+0200 (South Africa Standard Time), 'CONT-1743445953843-xphef6jgf', NULL);
INSERT INTO "AccountTransaction" VALUES (73, 1, 1, 200, Mon Mar 31 2025 20:32:34 GMT+0200 (South Africa Standard Time), 'CONT-1743445954818-vjcfpmulv', NULL);
INSERT INTO "AccountTransaction" VALUES (74, 1, 1, 200, Mon Mar 31 2025 20:32:35 GMT+0200 (South Africa Standard Time), 'CONT-1743445955682-vmxyq3pg0', NULL);
INSERT INTO "AccountTransaction" VALUES (75, 1, 1, 200, Mon Mar 31 2025 20:32:36 GMT+0200 (South Africa Standard Time), 'CONT-1743445956348-6nn8ryx5v', NULL);
INSERT INTO "AccountTransaction" VALUES (76, 1, 1, 200, Mon Mar 31 2025 20:32:36 GMT+0200 (South Africa Standard Time), 'CONT-1743445956906-ia9f9d5g4', NULL);
INSERT INTO "AccountTransaction" VALUES (77, 10, 1, 400, Fri Apr 11 2025 15:14:15 GMT+0200 (South Africa Standard Time), 'CONT-1744377254996-n7tlo48xb', NULL);


-- Table structure for TransactionType
DROP TABLE IF EXISTS "TransactionType" CASCADE;
CREATE TABLE "TransactionType" (
  "id" integer NOT NULL,
  "name" text NOT NULL
);

-- Data for TransactionType
INSERT INTO "TransactionType" VALUES (1, 'CONTRIBUTION');
INSERT INTO "TransactionType" VALUES (3, 'CREDIT');


-- Table structure for CreditScoreHistory
DROP TABLE IF EXISTS "CreditScoreHistory" CASCADE;
CREATE TABLE "CreditScoreHistory" (
  "id" integer NOT NULL,
  "userId" integer NOT NULL,
  "score" integer NOT NULL,
  "status" text NOT NULL,
  "details" jsonb,
  "createdAt" timestamp without time zone NOT NULL
);

-- Data for CreditScoreHistory
INSERT INTO "CreditScoreHistory" VALUES (1, 1, 35, 'Very Poor', [object Object], Fri Jan 24 2025 12:09:06 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (2, 1, 35, 'Very Poor', [object Object], Fri Jan 24 2025 12:11:56 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (3, 1, 35, 'Very Poor', [object Object], Fri Jan 24 2025 12:12:52 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (4, 1, 35, 'Very Poor', [object Object], Fri Jan 24 2025 14:41:52 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (5, 1, 35, 'Very Poor', [object Object], Sat Jan 25 2025 08:14:10 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (6, 1, 35, 'Very Poor', [object Object], Sat Jan 25 2025 08:16:18 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (7, 1, 35, 'Very Poor', [object Object], Sat Jan 25 2025 10:16:20 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (8, 1, 35, 'Very Poor', [object Object], Sat Jan 25 2025 16:33:36 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (9, 1, 35, 'Very Poor', [object Object], Sat Jan 25 2025 16:34:13 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (10, 1, 35, 'Very Poor', [object Object], Sat Jan 25 2025 16:36:54 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (11, 1, 35, 'Very Poor', [object Object], Sat Jan 25 2025 16:36:56 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (12, 1, 35, 'Very Poor', [object Object], Sat Jan 25 2025 22:55:49 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (13, 1, 35, 'Very Poor', [object Object], Sat Jan 25 2025 22:56:56 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (14, 1, 35, 'Very Poor', [object Object], Mon Jan 27 2025 09:33:28 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (15, 1, 35, 'Very Poor', [object Object], Tue Jan 28 2025 17:45:01 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (16, 1, 35, 'Very Poor', [object Object], Wed Jan 29 2025 07:54:49 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (17, 1, 35, 'Very Poor', [object Object], Wed Jan 29 2025 08:04:29 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (18, 1, 35, 'Very Poor', [object Object], Thu Jan 30 2025 12:20:51 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (19, 1, 35, 'Very Poor', [object Object], Fri Jan 31 2025 10:22:58 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (20, 1, 35, 'Very Poor', [object Object], Fri Jan 31 2025 10:25:30 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (21, 1, 35, 'Very Poor', [object Object], Sat Feb 01 2025 09:28:46 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (22, 1, 35, 'Very Poor', [object Object], Sat Feb 01 2025 09:29:08 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (23, 1, 35, 'Very Poor', [object Object], Sat Feb 01 2025 10:09:15 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (24, 1, 35, 'Very Poor', [object Object], Sat Feb 01 2025 10:09:17 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (25, 1, 35, 'Very Poor', [object Object], Sat Feb 01 2025 10:23:17 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (26, 1, 35, 'Very Poor', [object Object], Sat Feb 01 2025 10:28:32 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (27, 1, 35, 'Very Poor', [object Object], Sat Feb 01 2025 10:33:16 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (28, 1, 35, 'Very Poor', [object Object], Mon Feb 03 2025 19:40:04 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (29, 1, 35, 'Very Poor', [object Object], Mon Feb 03 2025 19:40:09 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (30, 1, 35, 'Very Poor', [object Object], Tue Feb 04 2025 07:51:49 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (31, 1, 35, 'Very Poor', [object Object], Tue Feb 04 2025 11:48:20 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (32, 10, 35, 'Very Poor', [object Object], Tue Feb 04 2025 12:04:32 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (33, 10, 35, 'Very Poor', [object Object], Tue Feb 04 2025 12:04:40 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (34, 10, 35, 'Very Poor', [object Object], Tue Feb 04 2025 12:05:14 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (35, 10, 35, 'Very Poor', [object Object], Tue Feb 04 2025 12:05:18 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (36, 1, 35, 'Very Poor', [object Object], Tue Feb 04 2025 14:16:02 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (37, 11, 35, 'Very Poor', [object Object], Tue Feb 04 2025 14:30:49 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (38, 11, 35, 'Very Poor', [object Object], Tue Feb 04 2025 14:52:29 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (39, 11, 35, 'Very Poor', [object Object], Tue Feb 04 2025 14:55:10 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (40, 1, 35, 'Very Poor', [object Object], Tue Feb 04 2025 19:06:01 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (41, 1, 35, 'Very Poor', [object Object], Tue Feb 04 2025 19:07:09 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (42, 1, 35, 'Very Poor', [object Object], Tue Feb 04 2025 20:05:25 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (43, 10, 35, 'Very Poor', [object Object], Tue Feb 04 2025 21:14:02 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (44, 5, 35, 'Very Poor', [object Object], Wed Feb 05 2025 04:58:36 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (45, 1, 35, 'Very Poor', [object Object], Wed Feb 05 2025 08:20:45 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (46, 1, 35, 'Very Poor', [object Object], Wed Feb 05 2025 08:21:32 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (47, 1, 35, 'Very Poor', [object Object], Wed Feb 05 2025 08:23:45 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (48, 1, 35, 'Very Poor', [object Object], Wed Feb 05 2025 08:25:06 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (49, 1, 35, 'Very Poor', [object Object], Wed Feb 05 2025 08:25:15 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (50, 1, 35, 'Very Poor', [object Object], Wed Feb 05 2025 08:26:04 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (51, 1, 35, 'Very Poor', [object Object], Wed Feb 05 2025 09:05:58 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (52, 1, 35, 'Very Poor', [object Object], Wed Feb 05 2025 10:27:10 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (53, 1, 35, 'Very Poor', [object Object], Wed Feb 05 2025 10:34:25 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (54, 1, 35, 'Very Poor', [object Object], Wed Feb 05 2025 10:36:36 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (55, 1, 35, 'Very Poor', [object Object], Wed Feb 05 2025 10:48:37 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (56, 1, 35, 'Very Poor', [object Object], Wed Feb 05 2025 10:48:50 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (57, 13, 35, 'Very Poor', [object Object], Wed Feb 05 2025 10:49:01 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (58, 13, 35, 'Very Poor', [object Object], Wed Feb 05 2025 10:49:36 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (59, 1, 35, 'Very Poor', [object Object], Wed Feb 05 2025 10:50:42 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (60, 1, 35, 'Very Poor', [object Object], Wed Feb 05 2025 10:51:05 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (61, 1, 35, 'Very Poor', [object Object], Wed Feb 05 2025 11:37:17 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (62, 1, 35, 'Very Poor', [object Object], Wed Feb 05 2025 11:37:48 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (63, 1, 35, 'Very Poor', [object Object], Wed Feb 05 2025 11:43:57 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (64, 1, 35, 'Very Poor', [object Object], Wed Feb 05 2025 11:44:02 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (65, 1, 35, 'Very Poor', [object Object], Wed Feb 05 2025 12:21:54 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (66, 1, 35, 'Very Poor', [object Object], Wed Feb 05 2025 12:23:56 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (67, 7, 33, 'Very Poor', [object Object], Wed Feb 05 2025 12:55:03 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (68, 7, 33, 'Very Poor', [object Object], Wed Feb 05 2025 12:55:10 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (69, 7, 33, 'Very Poor', [object Object], Wed Feb 05 2025 13:01:19 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (70, 7, 33, 'Very Poor', [object Object], Wed Feb 05 2025 13:01:20 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (71, 1, 35, 'Very Poor', [object Object], Wed Feb 05 2025 13:23:10 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (72, 1, 35, 'Very Poor', [object Object], Wed Feb 05 2025 13:23:11 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (73, 1, 35, 'Very Poor', [object Object], Wed Feb 05 2025 13:23:35 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (74, 1, 35, 'Very Poor', [object Object], Wed Feb 05 2025 13:25:28 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (75, 1, 35, 'Very Poor', [object Object], Wed Feb 05 2025 13:26:47 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (76, 1, 35, 'Very Poor', [object Object], Wed Feb 05 2025 13:32:35 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (77, 1, 35, 'Very Poor', [object Object], Wed Feb 05 2025 13:38:22 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (78, 1, 35, 'Very Poor', [object Object], Wed Feb 05 2025 13:38:23 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (79, 12, 35, 'Very Poor', [object Object], Wed Feb 05 2025 14:17:19 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (80, 12, 35, 'Very Poor', [object Object], Wed Feb 05 2025 14:20:53 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (81, 12, 35, 'Very Poor', [object Object], Wed Feb 05 2025 14:20:56 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (82, 1, 35, 'Very Poor', [object Object], Wed Feb 05 2025 14:51:51 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (83, 1, 35, 'Very Poor', [object Object], Wed Feb 05 2025 14:52:04 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (84, 1, 35, 'Very Poor', [object Object], Wed Feb 05 2025 14:52:05 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (85, 1, 35, 'Very Poor', [object Object], Wed Feb 05 2025 15:46:50 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (86, 1, 35, 'Very Poor', [object Object], Wed Feb 05 2025 15:47:01 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (87, 1, 35, 'Very Poor', [object Object], Wed Feb 05 2025 15:47:02 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (88, 7, 33, 'Very Poor', [object Object], Wed Feb 05 2025 16:18:52 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (89, 7, 33, 'Very Poor', [object Object], Wed Feb 05 2025 16:18:53 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (90, 1, 35, 'Very Poor', [object Object], Wed Feb 05 2025 16:30:53 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (91, 1, 35, 'Very Poor', [object Object], Wed Feb 05 2025 16:30:56 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (92, 1, 35, 'Very Poor', [object Object], Wed Feb 05 2025 16:31:21 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (93, 1, 35, 'Very Poor', [object Object], Wed Feb 05 2025 16:31:23 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (94, 1, 35, 'Very Poor', [object Object], Wed Feb 05 2025 16:33:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (95, 1, 35, 'Very Poor', [object Object], Wed Feb 05 2025 16:33:13 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (96, 1, 35, 'Very Poor', [object Object], Wed Feb 05 2025 16:34:02 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (97, 1, 35, 'Very Poor', [object Object], Wed Feb 05 2025 16:34:04 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (98, 10, 35, 'Very Poor', [object Object], Wed Feb 05 2025 18:10:36 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (99, 1, 35, 'Very Poor', [object Object], Wed Feb 05 2025 18:39:35 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (100, 1, 35, 'Very Poor', [object Object], Wed Feb 05 2025 18:53:03 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (101, 1, 35, 'Very Poor', [object Object], Wed Feb 05 2025 19:20:25 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (102, 1, 35, 'Very Poor', [object Object], Wed Feb 05 2025 19:22:07 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (103, 1, 35, 'Very Poor', [object Object], Wed Feb 05 2025 19:29:14 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (104, 1, 35, 'Very Poor', [object Object], Wed Feb 05 2025 19:30:44 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (105, 1, 35, 'Very Poor', [object Object], Wed Feb 05 2025 19:32:07 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (106, 1, 35, 'Very Poor', [object Object], Wed Feb 05 2025 19:32:37 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (107, 7, 33, 'Very Poor', [object Object], Wed Feb 05 2025 20:00:41 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (108, 5, 35, 'Very Poor', [object Object], Thu Feb 06 2025 03:49:00 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (109, 5, 35, 'Very Poor', [object Object], Thu Feb 06 2025 03:49:59 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (110, 1, 35, 'Very Poor', [object Object], Thu Feb 06 2025 07:37:34 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (111, 1, 35, 'Very Poor', [object Object], Thu Feb 06 2025 07:37:52 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (112, 1, 35, 'Very Poor', [object Object], Thu Feb 06 2025 07:38:30 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (113, 1, 69, 'Very Poor', [object Object], Thu Feb 06 2025 07:40:26 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (114, 1, 69, 'Very Poor', [object Object], Thu Feb 06 2025 07:40:44 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (115, 1, 69, 'Very Poor', [object Object], Thu Feb 06 2025 07:41:35 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (116, 1, 69, 'Very Poor', [object Object], Thu Feb 06 2025 07:41:37 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (117, 1, 69, 'Very Poor', [object Object], Thu Feb 06 2025 07:41:55 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (118, 1, 69, 'Very Poor', [object Object], Thu Feb 06 2025 07:41:56 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (119, 1, 69, 'Very Poor', [object Object], Thu Feb 06 2025 07:54:06 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (120, 1, 69, 'Very Poor', [object Object], Thu Feb 06 2025 08:05:09 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (121, 1, 69, 'Very Poor', [object Object], Thu Feb 06 2025 08:10:16 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (122, 1, 69, 'Very Poor', [object Object], Thu Feb 06 2025 08:11:01 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (123, 1, 69, 'Very Poor', [object Object], Thu Feb 06 2025 08:11:05 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (124, 7, 33, 'Very Poor', [object Object], Fri Feb 07 2025 04:26:59 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (125, 7, 33, 'Very Poor', [object Object], Fri Feb 07 2025 13:11:44 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (126, 7, 33, 'Very Poor', [object Object], Fri Feb 07 2025 13:11:51 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (127, 7, 33, 'Very Poor', [object Object], Fri Feb 07 2025 13:11:52 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (128, 7, 33, 'Very Poor', [object Object], Fri Feb 07 2025 13:12:26 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (129, 7, 33, 'Very Poor', [object Object], Fri Feb 07 2025 13:12:34 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (130, 7, 33, 'Very Poor', [object Object], Fri Feb 07 2025 13:12:35 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (131, 7, 33, 'Very Poor', [object Object], Fri Feb 07 2025 13:14:28 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (132, 7, 33, 'Very Poor', [object Object], Fri Feb 07 2025 13:14:30 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (133, 7, 33, 'Very Poor', [object Object], Fri Feb 07 2025 13:15:10 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (134, 7, 33, 'Very Poor', [object Object], Fri Feb 07 2025 13:15:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (135, 1, 69, 'Very Poor', [object Object], Sat Feb 08 2025 08:08:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (136, 1, 69, 'Very Poor', [object Object], Sat Feb 08 2025 08:08:45 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (137, 1, 69, 'Very Poor', [object Object], Sat Feb 08 2025 08:08:46 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (138, 1, 69, 'Very Poor', [object Object], Sat Feb 08 2025 08:20:30 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (139, 1, 69, 'Very Poor', [object Object], Sat Feb 08 2025 08:20:31 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (140, 7, 33, 'Very Poor', [object Object], Sat Feb 08 2025 08:21:01 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (141, 7, 33, 'Very Poor', [object Object], Sat Feb 08 2025 08:21:05 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (142, 7, 33, 'Very Poor', [object Object], Sat Feb 08 2025 08:21:07 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (143, 1, 69, 'Very Poor', [object Object], Sat Feb 08 2025 08:21:34 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (144, 1, 69, 'Very Poor', [object Object], Sat Feb 08 2025 08:21:35 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (145, 7, 33, 'Very Poor', [object Object], Sat Feb 08 2025 10:22:57 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (146, 1, 69, 'Very Poor', [object Object], Sat Feb 08 2025 14:55:43 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (147, 1, 69, 'Very Poor', [object Object], Sat Feb 08 2025 14:55:52 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (148, 1, 69, 'Very Poor', [object Object], Sat Feb 08 2025 14:55:54 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (149, 1, 135, 'Very Poor', [object Object], Sat Feb 08 2025 17:11:34 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (150, 1, 135, 'Very Poor', [object Object], Sat Feb 08 2025 17:25:11 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (151, 1, 135, 'Very Poor', [object Object], Sat Feb 08 2025 17:30:38 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (152, 7, 33, 'Very Poor', [object Object], Sat Feb 08 2025 20:57:44 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (153, 1, 135, 'Very Poor', [object Object], Mon Feb 10 2025 10:34:48 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (154, 1, 135, 'Very Poor', [object Object], Mon Feb 10 2025 14:01:11 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (155, 1, 135, 'Very Poor', [object Object], Mon Feb 10 2025 14:01:20 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (156, 1, 135, 'Very Poor', [object Object], Tue Feb 11 2025 10:07:01 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (157, 1, 135, 'Very Poor', [object Object], Tue Feb 11 2025 10:07:31 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (158, 1, 135, 'Very Poor', [object Object], Tue Feb 11 2025 10:07:42 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (159, 1, 135, 'Very Poor', [object Object], Tue Feb 11 2025 10:08:44 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (160, 1, 135, 'Very Poor', [object Object], Tue Feb 11 2025 10:09:18 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (161, 1, 135, 'Very Poor', [object Object], Tue Feb 11 2025 10:17:11 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (162, 1, 135, 'Very Poor', [object Object], Tue Feb 11 2025 11:35:49 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (163, 1, 135, 'Very Poor', [object Object], Tue Feb 11 2025 12:20:54 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (164, 1, 135, 'Very Poor', [object Object], Tue Feb 11 2025 12:21:50 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (165, 1, 135, 'Very Poor', [object Object], Tue Feb 11 2025 13:43:58 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (166, 1, 135, 'Very Poor', [object Object], Tue Feb 11 2025 13:44:16 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (167, 1, 135, 'Very Poor', [object Object], Tue Feb 11 2025 13:58:16 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (168, 1, 135, 'Very Poor', [object Object], Tue Feb 11 2025 13:59:18 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (169, 1, 135, 'Very Poor', [object Object], Tue Feb 11 2025 13:59:20 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (170, 1, 135, 'Very Poor', [object Object], Tue Feb 11 2025 14:01:08 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (171, 1, 135, 'Very Poor', [object Object], Tue Feb 11 2025 17:08:47 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (172, 1, 135, 'Very Poor', [object Object], Wed Feb 12 2025 18:07:58 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (173, 1, 135, 'Very Poor', [object Object], Wed Feb 12 2025 18:09:22 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (174, 1, 135, 'Very Poor', [object Object], Wed Feb 12 2025 18:09:25 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (175, 14, 35, 'Very Poor', [object Object], Wed Feb 12 2025 18:31:54 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (176, 14, 35, 'Very Poor', [object Object], Wed Feb 12 2025 18:31:57 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (177, 1, 135, 'Very Poor', [object Object], Wed Feb 12 2025 19:36:54 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (178, 1, 135, 'Very Poor', [object Object], Wed Feb 12 2025 19:38:10 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (179, 1, 135, 'Very Poor', [object Object], Wed Feb 12 2025 19:38:28 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (180, 1, 135, 'Very Poor', [object Object], Wed Feb 12 2025 19:38:37 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (181, 1, 135, 'Very Poor', [object Object], Wed Feb 12 2025 19:38:39 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (182, 1, 135, 'Very Poor', [object Object], Thu Feb 13 2025 07:10:09 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (183, 1, 135, 'Very Poor', [object Object], Thu Feb 13 2025 07:10:24 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (184, 1, 135, 'Very Poor', [object Object], Thu Feb 13 2025 08:14:17 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (185, 1, 135, 'Very Poor', [object Object], Thu Feb 13 2025 19:31:50 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (186, 1, 135, 'Very Poor', [object Object], Thu Feb 13 2025 19:32:13 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (187, 1, 135, 'Very Poor', [object Object], Thu Feb 13 2025 19:32:14 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (188, 1, 135, 'Very Poor', [object Object], Thu Feb 13 2025 19:50:05 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (189, 1, 135, 'Very Poor', [object Object], Thu Feb 13 2025 19:50:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (190, 1, 135, 'Very Poor', [object Object], Fri Feb 14 2025 07:29:48 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (191, 1, 135, 'Very Poor', [object Object], Fri Feb 14 2025 08:37:03 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (192, 1, 135, 'Very Poor', [object Object], Fri Feb 14 2025 08:38:05 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (193, 1, 135, 'Very Poor', [object Object], Fri Feb 14 2025 08:48:28 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (194, 1, 135, 'Very Poor', [object Object], Fri Feb 14 2025 10:29:14 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (195, 1, 135, 'Very Poor', [object Object], Fri Feb 14 2025 12:59:27 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (196, 1, 135, 'Very Poor', [object Object], Fri Feb 14 2025 13:01:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (197, 1, 135, 'Very Poor', [object Object], Fri Feb 14 2025 13:01:31 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (198, 1, 135, 'Very Poor', [object Object], Fri Feb 14 2025 13:01:32 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (199, 1, 135, 'Very Poor', [object Object], Fri Feb 14 2025 14:31:22 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (200, 1, 135, 'Very Poor', [object Object], Fri Feb 14 2025 14:31:28 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (201, 1, 135, 'Very Poor', [object Object], Fri Feb 14 2025 14:31:29 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (202, 1, 135, 'Very Poor', [object Object], Fri Feb 14 2025 15:40:34 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (203, 7, 33, 'Very Poor', [object Object], Fri Feb 14 2025 15:45:49 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (204, 7, 33, 'Very Poor', [object Object], Fri Feb 14 2025 15:46:37 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (205, 7, 33, 'Very Poor', [object Object], Fri Feb 14 2025 15:46:52 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (206, 1, 135, 'Very Poor', [object Object], Fri Feb 14 2025 15:55:49 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (207, 1, 135, 'Very Poor', [object Object], Fri Feb 14 2025 15:55:50 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (208, 1, 135, 'Very Poor', [object Object], Fri Feb 14 2025 19:12:35 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (209, 1, 135, 'Very Poor', [object Object], Fri Feb 14 2025 19:12:40 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (210, 1, 135, 'Very Poor', [object Object], Fri Feb 14 2025 19:12:41 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (211, 1, 135, 'Very Poor', [object Object], Fri Feb 14 2025 19:12:43 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (212, 1, 135, 'Very Poor', [object Object], Fri Feb 14 2025 19:12:44 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (213, 1, 135, 'Very Poor', [object Object], Fri Feb 14 2025 19:13:46 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (214, 1, 135, 'Very Poor', [object Object], Fri Feb 14 2025 19:17:25 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (215, 1, 135, 'Very Poor', [object Object], Fri Feb 14 2025 19:17:37 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (216, 1, 135, 'Very Poor', [object Object], Fri Feb 14 2025 19:17:48 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (217, 1, 135, 'Very Poor', [object Object], Fri Feb 14 2025 19:18:52 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (218, 1, 135, 'Very Poor', [object Object], Sun Feb 16 2025 20:53:25 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (219, 1, 135, 'Very Poor', [object Object], Sun Feb 16 2025 20:53:41 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (220, 1, 135, 'Very Poor', [object Object], Sun Feb 16 2025 20:55:53 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (221, 1, 135, 'Very Poor', [object Object], Sun Feb 16 2025 20:56:10 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (222, 1, 135, 'Very Poor', [object Object], Sun Feb 16 2025 20:56:37 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (223, 1, 135, 'Very Poor', [object Object], Sun Feb 16 2025 21:00:43 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (224, 1, 135, 'Very Poor', [object Object], Sun Feb 16 2025 21:00:46 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (225, 1, 135, 'Very Poor', [object Object], Sun Feb 16 2025 21:00:48 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (226, 16, 35, 'Very Poor', [object Object], Sun Feb 16 2025 21:12:05 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (227, 1, 135, 'Very Poor', [object Object], Mon Feb 17 2025 15:47:44 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (228, 1, 135, 'Very Poor', [object Object], Mon Feb 17 2025 15:47:50 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (229, 1, 135, 'Very Poor', [object Object], Mon Feb 17 2025 15:47:51 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (230, 1, 135, 'Very Poor', [object Object], Mon Feb 17 2025 15:58:47 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (231, 1, 135, 'Very Poor', [object Object], Mon Feb 17 2025 15:59:11 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (232, 16, 35, 'Very Poor', [object Object], Mon Feb 17 2025 17:22:49 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (233, 16, 35, 'Very Poor', [object Object], Mon Feb 17 2025 17:23:17 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (234, 16, 35, 'Very Poor', [object Object], Mon Feb 17 2025 17:23:20 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (235, 1, 135, 'Very Poor', [object Object], Tue Feb 18 2025 08:00:57 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (236, 1, 137, 'Very Poor', [object Object], Mon Feb 24 2025 12:58:45 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (237, 1, 137, 'Very Poor', [object Object], Mon Feb 24 2025 12:58:52 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (238, 14, 37, 'Very Poor', [object Object], Tue Feb 25 2025 19:11:05 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (239, 14, 37, 'Very Poor', [object Object], Tue Feb 25 2025 19:11:27 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (240, 14, 37, 'Very Poor', [object Object], Tue Feb 25 2025 19:12:19 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (241, 14, 37, 'Very Poor', [object Object], Tue Feb 25 2025 19:12:20 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (242, 14, 37, 'Very Poor', [object Object], Tue Feb 25 2025 19:13:59 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (243, 14, 37, 'Very Poor', [object Object], Tue Feb 25 2025 19:14:00 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (244, 14, 37, 'Very Poor', [object Object], Tue Feb 25 2025 19:14:32 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (245, 14, 37, 'Very Poor', [object Object], Tue Feb 25 2025 19:14:39 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (246, 14, 37, 'Very Poor', [object Object], Tue Feb 25 2025 19:18:27 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (247, 14, 37, 'Very Poor', [object Object], Wed Feb 26 2025 08:13:39 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (248, 7, 33, 'Very Poor', [object Object], Wed Feb 26 2025 08:44:46 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (249, 7, 33, 'Very Poor', [object Object], Wed Feb 26 2025 08:45:22 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (250, 1, 137, 'Very Poor', [object Object], Wed Feb 26 2025 11:31:51 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (251, 1, 137, 'Very Poor', [object Object], Wed Feb 26 2025 11:32:02 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (252, 1, 173, 'Very Poor', [object Object], Wed Feb 26 2025 11:34:21 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (253, 1, 173, 'Very Poor', [object Object], Wed Feb 26 2025 11:34:25 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (254, 1, 173, 'Very Poor', [object Object], Wed Feb 26 2025 18:25:02 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (255, 1, 173, 'Very Poor', [object Object], Wed Feb 26 2025 18:29:09 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (256, 1, 173, 'Very Poor', [object Object], Wed Feb 26 2025 19:05:00 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (257, 14, 35, 'Very Poor', [object Object], Sat Mar 01 2025 10:38:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (258, 1, 173, 'Very Poor', [object Object], Sat Mar 01 2025 10:56:51 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (259, 1, 173, 'Very Poor', [object Object], Sat Mar 01 2025 10:57:46 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (260, 1, 173, 'Very Poor', [object Object], Sat Mar 01 2025 10:57:47 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (261, 1, 173, 'Very Poor', [object Object], Sat Mar 01 2025 11:01:00 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (262, 5, 37, 'Very Poor', [object Object], Sat Mar 01 2025 12:31:54 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (263, 5, 37, 'Very Poor', [object Object], Sat Mar 01 2025 12:33:35 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (264, 5, 214, 'Very Poor', [object Object], Sat Mar 01 2025 12:41:12 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (265, 5, 214, 'Very Poor', [object Object], Sat Mar 01 2025 12:46:41 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (266, 5, 214, 'Very Poor', [object Object], Sat Mar 01 2025 12:47:40 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (267, 5, 214, 'Very Poor', [object Object], Sat Mar 01 2025 12:47:45 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (268, 5, 214, 'Very Poor', [object Object], Sat Mar 01 2025 12:47:49 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (269, 5, 214, 'Very Poor', [object Object], Sat Mar 01 2025 12:48:03 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (270, 5, 214, 'Very Poor', [object Object], Sat Mar 01 2025 12:48:21 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (271, 7, 67, 'Very Poor', [object Object], Sat Mar 01 2025 13:08:22 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (272, 7, 67, 'Very Poor', [object Object], Sat Mar 01 2025 13:08:26 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (273, 7, 67, 'Very Poor', [object Object], Sat Mar 01 2025 13:10:18 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (274, 7, 67, 'Very Poor', [object Object], Sat Mar 01 2025 13:10:36 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (275, 7, 67, 'Very Poor', [object Object], Sat Mar 01 2025 13:10:40 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (276, 7, 100, 'Very Poor', [object Object], Sat Mar 01 2025 13:11:23 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (277, 7, 100, 'Very Poor', [object Object], Sat Mar 01 2025 13:11:24 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (278, 7, 100, 'Very Poor', [object Object], Sat Mar 01 2025 13:12:07 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (279, 7, 100, 'Very Poor', [object Object], Sat Mar 01 2025 13:12:11 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (280, 7, 100, 'Very Poor', [object Object], Sat Mar 01 2025 17:16:49 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (281, 7, 100, 'Very Poor', [object Object], Sat Mar 01 2025 17:16:55 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (282, 10, 37, 'Very Poor', [object Object], Sat Mar 01 2025 21:42:16 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (283, 10, 37, 'Very Poor', [object Object], Sat Mar 01 2025 21:43:58 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (284, 10, 37, 'Very Poor', [object Object], Sat Mar 01 2025 21:45:30 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (285, 10, 37, 'Very Poor', [object Object], Sat Mar 01 2025 21:45:50 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (286, 10, 37, 'Very Poor', [object Object], Sat Mar 01 2025 21:45:52 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (287, 10, 73, 'Very Poor', [object Object], Sat Mar 01 2025 21:48:37 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (288, 10, 73, 'Very Poor', [object Object], Sat Mar 01 2025 21:48:38 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (289, 10, 73, 'Very Poor', [object Object], Sat Mar 01 2025 21:48:59 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (290, 10, 73, 'Very Poor', [object Object], Sat Mar 01 2025 21:49:14 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (291, 10, 73, 'Very Poor', [object Object], Sat Mar 01 2025 21:49:17 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (292, 10, 73, 'Very Poor', [object Object], Sun Mar 02 2025 12:25:58 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (293, 1, 137, 'Very Poor', [object Object], Mon Mar 03 2025 12:56:49 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (294, 1, 137, 'Very Poor', [object Object], Mon Mar 03 2025 12:56:59 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (295, 1, 173, 'Very Poor', [object Object], Mon Mar 03 2025 12:58:26 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (296, 1, 173, 'Very Poor', [object Object], Mon Mar 03 2025 12:58:27 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (297, 1, 173, 'Very Poor', [object Object], Mon Mar 03 2025 15:18:31 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (298, 1, 173, 'Very Poor', [object Object], Tue Mar 04 2025 18:11:44 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (299, 1, 173, 'Very Poor', [object Object], Tue Mar 04 2025 18:13:17 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (300, 1, 173, 'Very Poor', [object Object], Tue Mar 04 2025 18:14:09 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (301, 1, 173, 'Very Poor', [object Object], Tue Mar 04 2025 18:14:18 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (302, 1, 173, 'Very Poor', [object Object], Tue Mar 04 2025 18:14:41 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (303, 1, 173, 'Very Poor', [object Object], Tue Mar 04 2025 20:51:28 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (304, 1, 173, 'Very Poor', [object Object], Tue Mar 04 2025 20:53:17 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (305, 1, 173, 'Very Poor', [object Object], Tue Mar 04 2025 20:54:28 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (306, 1, 173, 'Very Poor', [object Object], Tue Mar 04 2025 21:05:35 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (307, 1, 173, 'Very Poor', [object Object], Tue Mar 04 2025 21:15:48 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (308, 1, 173, 'Very Poor', [object Object], Tue Mar 04 2025 21:20:34 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (309, 1, 173, 'Very Poor', [object Object], Wed Mar 05 2025 06:00:22 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (310, 1, 173, 'Very Poor', [object Object], Wed Mar 05 2025 06:00:31 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (311, 1, 173, 'Very Poor', [object Object], Wed Mar 05 2025 06:00:58 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (312, 1, 173, 'Very Poor', [object Object], Wed Mar 05 2025 06:02:25 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (313, 1, 173, 'Very Poor', [object Object], Wed Mar 05 2025 06:27:32 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (314, 13, 37, 'Very Poor', [object Object], Wed Mar 05 2025 12:52:55 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (315, 13, 37, 'Very Poor', [object Object], Wed Mar 05 2025 12:54:24 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (316, 14, 73, 'Very Poor', [object Object], Wed Mar 05 2025 13:06:14 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (317, 1, 173, 'Very Poor', [object Object], Wed Mar 05 2025 16:24:08 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (318, 1, 173, 'Very Poor', [object Object], Wed Mar 05 2025 16:24:18 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (319, 1, 173, 'Very Poor', [object Object], Wed Mar 05 2025 16:24:19 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (320, 1, 173, 'Very Poor', [object Object], Wed Mar 05 2025 16:25:14 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (321, 1, 173, 'Very Poor', [object Object], Wed Mar 05 2025 16:25:16 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (322, 1, 173, 'Very Poor', [object Object], Fri Mar 07 2025 16:12:19 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (323, 1, 173, 'Very Poor', [object Object], Fri Mar 07 2025 17:05:18 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (324, 1, 173, 'Very Poor', [object Object], Fri Mar 07 2025 21:31:27 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (325, 1, 173, 'Very Poor', [object Object], Tue Mar 11 2025 07:45:23 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (326, 1, 173, 'Very Poor', [object Object], Tue Mar 11 2025 07:45:31 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (327, 1, 173, 'Very Poor', [object Object], Tue Mar 11 2025 08:13:13 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (328, 1, 173, 'Very Poor', [object Object], Tue Mar 11 2025 08:13:26 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (329, 1, 173, 'Very Poor', [object Object], Tue Mar 11 2025 08:13:27 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (330, 1, 173, 'Very Poor', [object Object], Tue Mar 11 2025 08:25:23 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (331, 1, 173, 'Very Poor', [object Object], Tue Mar 11 2025 08:42:01 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (332, 1, 173, 'Very Poor', [object Object], Tue Mar 11 2025 10:43:18 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (333, 1, 173, 'Very Poor', [object Object], Tue Mar 11 2025 11:25:15 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (334, 1, 173, 'Very Poor', [object Object], Tue Mar 11 2025 11:36:53 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (335, 1, 173, 'Very Poor', [object Object], Tue Mar 11 2025 11:38:43 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (336, 1, 173, 'Very Poor', [object Object], Tue Mar 11 2025 11:50:04 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (337, 1, 173, 'Very Poor', [object Object], Tue Mar 11 2025 12:01:55 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (338, 1, 173, 'Very Poor', [object Object], Tue Mar 11 2025 12:31:22 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (339, 1, 173, 'Very Poor', [object Object], Tue Mar 11 2025 13:43:13 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (340, 1, 173, 'Very Poor', [object Object], Tue Mar 11 2025 13:43:34 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (341, 1, 173, 'Very Poor', [object Object], Tue Mar 11 2025 13:43:44 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (342, 1, 173, 'Very Poor', [object Object], Tue Mar 11 2025 13:43:59 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (343, 1, 173, 'Very Poor', [object Object], Tue Mar 11 2025 13:44:00 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (344, 1, 173, 'Very Poor', [object Object], Tue Mar 11 2025 16:42:24 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (345, 1, 173, 'Very Poor', [object Object], Tue Mar 11 2025 17:43:38 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (346, 7, 102, 'Very Poor', [object Object], Tue Mar 11 2025 18:29:58 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (347, 7, 102, 'Very Poor', [object Object], Tue Mar 11 2025 18:30:52 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (348, 1, 173, 'Very Poor', [object Object], Tue Mar 11 2025 18:31:54 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (349, 1, 173, 'Very Poor', [object Object], Tue Mar 11 2025 18:31:57 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (350, 1, 173, 'Very Poor', [object Object], Tue Mar 11 2025 18:31:59 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (351, 1, 173, 'Very Poor', [object Object], Tue Mar 11 2025 18:32:20 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (353, 7, 102, 'Very Poor', [object Object], Tue Mar 11 2025 18:34:43 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (352, 1, 173, 'Very Poor', [object Object], Tue Mar 11 2025 18:33:08 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (354, 7, 102, 'Very Poor', [object Object], Tue Mar 11 2025 18:35:59 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (355, 1, 173, 'Very Poor', [object Object], Tue Mar 11 2025 19:52:04 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (356, 16, 35, 'Very Poor', [object Object], Wed Mar 12 2025 08:53:11 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (357, 16, 35, 'Very Poor', [object Object], Wed Mar 12 2025 08:53:35 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (358, 1, 173, 'Very Poor', [object Object], Thu Mar 20 2025 11:20:00 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (359, 1, 173, 'Very Poor', [object Object], Thu Mar 20 2025 16:57:46 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (360, 1, 173, 'Very Poor', [object Object], Thu Mar 20 2025 16:58:33 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (361, 1, 173, 'Very Poor', [object Object], Thu Mar 20 2025 18:25:33 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (362, 1, 175, 'Very Poor', [object Object], Mon Mar 24 2025 16:21:39 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (363, 14, 75, 'Very Poor', [object Object], Tue Mar 25 2025 12:31:04 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (364, 14, 75, 'Very Poor', [object Object], Tue Mar 25 2025 12:31:33 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (365, 5, 75, 'Very Poor', [object Object], Tue Mar 25 2025 13:40:47 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (366, 5, 75, 'Very Poor', [object Object], Tue Mar 25 2025 13:41:20 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (367, 5, 75, 'Very Poor', [object Object], Tue Mar 25 2025 13:41:29 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (368, 5, 75, 'Very Poor', [object Object], Tue Mar 25 2025 13:41:42 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (369, 5, 75, 'Very Poor', [object Object], Tue Mar 25 2025 13:41:43 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (370, 5, 75, 'Very Poor', [object Object], Tue Mar 25 2025 13:44:08 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (371, 5, 75, 'Very Poor', [object Object], Tue Mar 25 2025 13:44:24 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (372, 5, 75, 'Very Poor', [object Object], Tue Mar 25 2025 13:44:32 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (373, 5, 75, 'Very Poor', [object Object], Tue Mar 25 2025 13:44:34 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (374, 5, 110, 'Very Poor', [object Object], Tue Mar 25 2025 13:45:34 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (375, 5, 110, 'Very Poor', [object Object], Tue Mar 25 2025 13:45:36 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (376, 14, 75, 'Very Poor', [object Object], Wed Mar 26 2025 11:22:26 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (377, 1, 175, 'Very Poor', [object Object], Mon Mar 31 2025 15:41:11 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (378, 1, 175, 'Very Poor', [object Object], Mon Mar 31 2025 20:29:45 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (379, 1, 175, 'Very Poor', [object Object], Mon Mar 31 2025 20:30:23 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (380, 1, 175, 'Very Poor', [object Object], Mon Mar 31 2025 20:30:46 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (381, 1, 175, 'Very Poor', [object Object], Mon Mar 31 2025 20:30:56 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (382, 1, 351, 'Very Poor', [object Object], Mon Mar 31 2025 20:32:49 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (383, 1, 351, 'Very Poor', [object Object], Mon Mar 31 2025 20:32:52 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (384, 1, 351, 'Very Poor', [object Object], Mon Mar 31 2025 20:33:15 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (385, 1, 351, 'Very Poor', [object Object], Mon Mar 31 2025 20:39:49 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (386, 1, 351, 'Very Poor', [object Object], Mon Mar 31 2025 20:58:37 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (387, 1, 351, 'Very Poor', [object Object], Mon Mar 31 2025 20:58:44 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (388, 1, 351, 'Very Poor', [object Object], Mon Mar 31 2025 20:58:59 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (389, 1, 351, 'Very Poor', [object Object], Mon Mar 31 2025 20:59:03 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (390, 1, 351, 'Very Poor', [object Object], Mon Mar 31 2025 20:59:06 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (391, 1, 351, 'Very Poor', [object Object], Tue Apr 01 2025 04:28:00 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (392, 1, 351, 'Very Poor', [object Object], Tue Apr 01 2025 04:28:23 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (393, 1, 351, 'Very Poor', [object Object], Tue Apr 01 2025 04:28:55 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (394, 1, 351, 'Very Poor', [object Object], Tue Apr 01 2025 04:29:42 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (395, 1, 351, 'Very Poor', [object Object], Tue Apr 01 2025 04:30:49 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (396, 1, 351, 'Very Poor', [object Object], Tue Apr 01 2025 11:28:27 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (397, 1, 351, 'Very Poor', [object Object], Tue Apr 01 2025 11:37:20 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (398, 1, 351, 'Very Poor', [object Object], Tue Apr 01 2025 11:42:07 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (399, 1, 351, 'Very Poor', [object Object], Tue Apr 01 2025 13:35:23 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (400, 1, 351, 'Very Poor', [object Object], Tue Apr 01 2025 13:59:26 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (401, 1, 351, 'Very Poor', [object Object], Tue Apr 01 2025 13:59:28 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (402, 1, 351, 'Very Poor', [object Object], Tue Apr 01 2025 16:15:36 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (403, 1, 351, 'Very Poor', [object Object], Thu Apr 03 2025 08:53:13 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (404, 1, 351, 'Very Poor', [object Object], Thu Apr 03 2025 08:54:04 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (405, 10, 75, 'Very Poor', [object Object], Fri Apr 11 2025 15:08:04 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (406, 10, 75, 'Very Poor', [object Object], Fri Apr 11 2025 15:10:07 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (407, 10, 75, 'Very Poor', [object Object], Fri Apr 11 2025 15:10:47 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (408, 10, 75, 'Very Poor', [object Object], Fri Apr 11 2025 15:10:54 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (409, 10, 75, 'Very Poor', [object Object], Fri Apr 11 2025 15:11:03 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (410, 10, 75, 'Very Poor', [object Object], Fri Apr 11 2025 15:12:30 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (411, 10, 75, 'Very Poor', [object Object], Fri Apr 11 2025 15:12:31 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (412, 10, 75, 'Very Poor', [object Object], Fri Apr 11 2025 15:13:05 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (413, 10, 75, 'Very Poor', [object Object], Fri Apr 11 2025 15:13:07 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (414, 10, 75, 'Very Poor', [object Object], Fri Apr 11 2025 15:13:08 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (415, 10, 112, 'Very Poor', [object Object], Fri Apr 11 2025 15:15:07 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (416, 10, 112, 'Very Poor', [object Object], Fri Apr 11 2025 15:15:08 GMT+0200 (South Africa Standard Time));
INSERT INTO "CreditScoreHistory" VALUES (417, 10, 112, 'Very Poor', [object Object], Fri Apr 11 2025 15:15:29 GMT+0200 (South Africa Standard Time));


-- Table structure for LoanManagement
DROP TABLE IF EXISTS "LoanManagement" CASCADE;
CREATE TABLE "LoanManagement" (
  "id" integer NOT NULL,
  "userId" integer NOT NULL,
  "amountApproved" double precision NOT NULL,
  "interestRate" double precision NOT NULL,
  "tenure" integer NOT NULL,
  "status" text NOT NULL,
  "approvedById" integer NOT NULL,
  "approvedAt" timestamp without time zone NOT NULL,
  "disbursedAt" timestamp without time zone,
  "otpSent" text,
  "otpVerified" boolean NOT NULL
);


-- Table structure for Issue
DROP TABLE IF EXISTS "Issue" CASCADE;
CREATE TABLE "Issue" (
  "id" integer NOT NULL,
  "userId" integer NOT NULL,
  "issueType" text NOT NULL,
  "description" text NOT NULL,
  "issueDate" timestamp without time zone NOT NULL
);


-- Table structure for Contribution
DROP TABLE IF EXISTS "Contribution" CASCADE;
CREATE TABLE "Contribution" (
  "id" integer NOT NULL,
  "userId" integer NOT NULL,
  "amount" double precision NOT NULL,
  "contributionDate" timestamp without time zone NOT NULL,
  "paymentMethod" text NOT NULL,
  "status" text NOT NULL,
  "approvedById" integer,
  "approvedAt" timestamp without time zone,
  "notes" text,
  "transactionId" integer NOT NULL,
  "goalId" integer,
  "remainingAmount" double precision,
  "nextPaymentAmount" double precision,
  "nextPaymentDate" timestamp without time zone
);

-- Data for Contribution
INSERT INTO "Contribution" VALUES (64, 7, 1, Sat Mar 01 2025 02:00:00 GMT+0200 (South Africa Standard Time), 'Airtel ZM', 'Approved', NULL, NULL, '', 62, NULL, NULL, NULL, NULL);
INSERT INTO "Contribution" VALUES (51, 1, 1, Sat Feb 08 2025 02:00:00 GMT+0200 (South Africa Standard Time), 'Airtel ZM', 'Approved', NULL, NULL, '', 49, NULL, NULL, NULL, NULL);
INSERT INTO "Contribution" VALUES (44, 11, 200, Fri Jan 24 2025 02:00:00 GMT+0200 (South Africa Standard Time), 'bankTransfer', 'Approved', NULL, NULL, '', 42, NULL, NULL, NULL, NULL);
INSERT INTO "Contribution" VALUES (41, 5, 200, Fri Jan 24 2025 02:00:00 GMT+0200 (South Africa Standard Time), 'bankTransfer', 'Approved', 1, Tue Feb 04 2025 09:47:03 GMT+0200 (South Africa Standard Time), '', 39, NULL, NULL, NULL, NULL);
INSERT INTO "Contribution" VALUES (1, 1, 200, Fri Jan 24 2025 02:00:00 GMT+0200 (South Africa Standard Time), 'bankTransfer', 'Approved', 1, Tue Feb 04 2025 09:47:28 GMT+0200 (South Africa Standard Time), '', 1, NULL, NULL, 200, Tue Feb 25 2025 00:00:00 GMT+0200 (South Africa Standard Time));
INSERT INTO "Contribution" VALUES (43, 10, 200, Fri Jan 24 2025 02:00:00 GMT+0200 (South Africa Standard Time), 'bankTransfer', 'Approved', 1, Tue Feb 04 2025 11:30:31 GMT+0200 (South Africa Standard Time), '', 41, NULL, NULL, NULL, NULL);
INSERT INTO "Contribution" VALUES (47, 7, 1, Wed Feb 05 2025 11:41:18 GMT+0200 (South Africa Standard Time), 'Airtel ZM', 'Approved', NULL, NULL, NULL, 45, NULL, NULL, NULL, NULL);
INSERT INTO "Contribution" VALUES (49, 1, 1, Thu Feb 06 2025 07:39:26 GMT+0200 (South Africa Standard Time), 'Zamtel ZM', 'Approved', NULL, NULL, NULL, 47, NULL, NULL, NULL, NULL);
INSERT INTO "Contribution" VALUES (50, 1, 1, Sat Feb 08 2025 14:56:39 GMT+0200 (South Africa Standard Time), 'Airtel ZM', 'Approved', NULL, NULL, NULL, 48, NULL, NULL, NULL, NULL);
INSERT INTO "Contribution" VALUES (54, 7, 1, Wed Feb 26 2025 08:46:11 GMT+0200 (South Africa Standard Time), 'Airtel ZM', 'Approved', NULL, NULL, NULL, 52, NULL, NULL, NULL, NULL);
INSERT INTO "Contribution" VALUES (53, 16, 200, Sun Feb 16 2025 02:00:00 GMT+0200 (South Africa Standard Time), 'Airtel ZM', 'Approved', NULL, NULL, '', 51, NULL, NULL, NULL, NULL);
INSERT INTO "Contribution" VALUES (40, 4, 400, Fri Jan 24 2025 02:00:00 GMT+0200 (South Africa Standard Time), 'bankTransfer', 'Approved', 1, Tue Feb 04 2025 09:46:57 GMT+0200 (South Africa Standard Time), '', 38, NULL, NULL, NULL, NULL);
INSERT INTO "Contribution" VALUES (45, 12, 200, Fri Jan 24 2025 02:00:00 GMT+0200 (South Africa Standard Time), 'bankTransfer', 'Approved', NULL, NULL, '', 43, NULL, NULL, NULL, NULL);
INSERT INTO "Contribution" VALUES (63, 5, 200, Sat Mar 01 2025 02:00:00 GMT+0200 (South Africa Standard Time), 'MTN ZM', 'Approved', NULL, NULL, '', 61, NULL, NULL, NULL, NULL);
INSERT INTO "Contribution" VALUES (42, 6, 200, Fri Jan 24 2025 02:00:00 GMT+0200 (South Africa Standard Time), 'bankTransfer', 'Approved', 1, Tue Feb 04 2025 09:47:10 GMT+0200 (South Africa Standard Time), '', 40, NULL, NULL, NULL, NULL);
INSERT INTO "Contribution" VALUES (48, 8, 200, Fri Jan 24 2025 02:00:00 GMT+0200 (South Africa Standard Time), 'bankTransfer', 'Approved', NULL, NULL, '', 46, NULL, NULL, NULL, NULL);
INSERT INTO "Contribution" VALUES (46, 13, 200, Fri Jan 24 2025 02:00:00 GMT+0200 (South Africa Standard Time), 'bankTransfer', 'Approved', NULL, NULL, '', 44, NULL, NULL, NULL, NULL);
INSERT INTO "Contribution" VALUES (58, 15, 200, Sat Mar 01 2025 02:00:00 GMT+0200 (South Africa Standard Time), 'Airtel ZM', 'Approved', NULL, NULL, '', 56, NULL, NULL, NULL, NULL);
INSERT INTO "Contribution" VALUES (65, 10, 200, Sat Mar 01 2025 02:00:00 GMT+0200 (South Africa Standard Time), 'Airtel ZM', 'Approved', NULL, NULL, '', 63, NULL, NULL, NULL, NULL);
INSERT INTO "Contribution" VALUES (67, 14, 200, Sat Jan 25 2025 02:00:00 GMT+0200 (South Africa Standard Time), 'bankTransfer', 'Approved', NULL, NULL, '', 65, NULL, NULL, NULL, NULL);
INSERT INTO "Contribution" VALUES (52, 14, 200, Wed Feb 26 2025 02:00:00 GMT+0200 (South Africa Standard Time), 'Airtel ZM', 'Approved', 1, Wed Feb 26 2025 10:41:13 GMT+0200 (South Africa Standard Time), '', 50, NULL, NULL, NULL, NULL);
INSERT INTO "Contribution" VALUES (68, 1, 200, Mon Mar 03 2025 12:58:08 GMT+0200 (South Africa Standard Time), 'Airtel ZM', 'Approved', NULL, NULL, NULL, 66, NULL, NULL, NULL, NULL);
INSERT INTO "Contribution" VALUES (69, 13, 400, Wed Mar 05 2025 12:57:32 GMT+0200 (South Africa Standard Time), 'Airtel ZM', 'Approved', NULL, NULL, NULL, 67, NULL, NULL, NULL, NULL);
INSERT INTO "Contribution" VALUES (70, 16, 400, Wed Mar 12 2025 09:02:44 GMT+0200 (South Africa Standard Time), 'Airtel ZM', 'Approved', NULL, NULL, NULL, 68, NULL, NULL, NULL, NULL);
INSERT INTO "Contribution" VALUES (73, 5, 200, Tue Mar 25 2025 13:45:21 GMT+0200 (South Africa Standard Time), 'Airtel ZM', 'Approved', NULL, NULL, NULL, 71, NULL, NULL, NULL, NULL);
INSERT INTO "Contribution" VALUES (74, 1, 200, Mon Mar 31 2025 20:32:33 GMT+0200 (South Africa Standard Time), 'Airtel ZM', 'Approved', NULL, NULL, NULL, 72, NULL, NULL, NULL, NULL);
INSERT INTO "Contribution" VALUES (79, 10, 400, Fri Apr 11 2025 15:14:15 GMT+0200 (South Africa Standard Time), 'Airtel ZM', 'Approved', NULL, NULL, NULL, 77, NULL, NULL, NULL, NULL);


-- Table structure for ContributionGoal
DROP TABLE IF EXISTS "ContributionGoal" CASCADE;
CREATE TABLE "ContributionGoal" (
  "id" integer NOT NULL,
  "userId" integer NOT NULL,
  "targetAmount" double precision NOT NULL,
  "startDate" timestamp without time zone NOT NULL,
  "endDate" timestamp without time zone NOT NULL,
  "category" text,
  "description" text,
  "createdAt" timestamp without time zone NOT NULL,
  "updatedAt" timestamp without time zone NOT NULL
);


-- Table structure for Notification
DROP TABLE IF EXISTS "Notification" CASCADE;
CREATE TABLE "Notification" (
  "id" integer NOT NULL,
  "userId" integer NOT NULL,
  "type" text NOT NULL,
  "message" text NOT NULL,
  "status" text NOT NULL,
  "createdAt" timestamp without time zone NOT NULL
);

-- Data for Notification
INSERT INTO "Notification" VALUES (1, 7, 'LOAN_APPLICATION', 'New loan application received from CHRISTOPHER', 'UNREAD', Sat Feb 08 2025 20:58:49 GMT+0200 (South Africa Standard Time));


-- Table structure for User
DROP TABLE IF EXISTS "User" CASCADE;
CREATE TABLE "User" (
  "id" integer NOT NULL,
  "memberId" text NOT NULL,
  "firstName" text NOT NULL,
  "lastName" text NOT NULL,
  "nrcPassportNumber" text NOT NULL,
  "residentialAddress" text NOT NULL,
  "gender" text NOT NULL,
  "dob" timestamp without time zone NOT NULL,
  "primaryContact" text NOT NULL,
  "email" text NOT NULL,
  "joinedDate" timestamp without time zone NOT NULL,
  "status" USER-DEFINED NOT NULL,
  "role" USER-DEFINED NOT NULL,
  "password" text NOT NULL,
  "clerkUserId" text,
  "twoFactorEnabled" boolean NOT NULL,
  "twoFactorSecret" text,
  "nrcBackImage" text,
  "nrcFrontImage" text,
  "nrcPdfDocument" text
);

-- Data for User
INSERT INTO "User" VALUES (7, 'MEM497820', 'CHRISTOPHER', 'ZULU', '412787/53/1', '16 SINDA, P.O BOX 16 Sinda', 'MALE', Tue Aug 26 1997 00:00:00 GMT+0200 (South Africa Standard Time), '0971488377', 'christopherzulu04@gmail.com', Mon Feb 03 2025 15:08:37 GMT+0200 (South Africa Standard Time), 'APPROVED', 'ADMIN', '', 'user_2sCfYve7KA2VtTsY658Q78bQlCO', false, NULL, NULL, NULL, NULL);
INSERT INTO "User" VALUES (8, 'MEM746836', 'Samson', 'Muchindika', '352793/67/1', 'Kabwata site and service', 'MALE', Sat Sep 23 1978 00:00:00 GMT+0200 (South Africa Standard Time), '0966877295', 'kapampale@gmail.com', Mon Feb 03 2025 19:24:55 GMT+0200 (South Africa Standard Time), 'APPROVED', 'ADMIN', '', 'user_2s2a1oAkqbI89iMCMfA79vZ0Kxj', false, NULL, NULL, NULL, NULL);
INSERT INTO "User" VALUES (9, 'MEM215873', 'Kennedy Moola', 'Gutinyu', '734716/11/1', '6 Clarkia Street Luangwa Kabwe', 'MALE', Wed May 03 1978 22:57:27 GMT+0200 (South Africa Standard Time), '+260977497594', 'kengutinyu@yahoo.com', Mon Feb 03 2025 23:03:42 GMT+0200 (South Africa Standard Time), 'APPROVED', 'MEMBER', '', 'user_2sXyQ5DHxHb6YMoWPOg4rRfQldE', false, NULL, NULL, NULL, NULL);
INSERT INTO "User" VALUES (10, 'MEM487472', 'samuel', 'Mthembu', '269166/66/1', 'P.o box 20406 Kitwe ZambiaKitwe 10101', 'MALE', Sat Feb 10 1979 00:00:00 GMT+0200 (South Africa Standard Time), '+260975486668', 'chinyamasam@gmail.com', Tue Feb 04 2025 10:31:55 GMT+0200 (South Africa Standard Time), 'APPROVED', 'MEMBER', '', 'user_2sZKW2pZIehNyvmwN9gScXs15iR', false, NULL, NULL, NULL, NULL);
INSERT INTO "User" VALUES (3, 'MEM92695', 'Next', 'Dev', '412777/53/1', 'Ndola', 'MALE', Wed Oct 17 2018 00:00:00 GMT+0200 (South Africa Standard Time), '+260770181102', 'nextdev45@gmail.com', Sat Jan 25 2025 08:32:05 GMT+0200 (South Africa Standard Time), 'PENDING', 'ADMIN', '', 'user_2s6r1u8uom5JSqimzaZ4ZE0kKCk', false, NULL, NULL, NULL, NULL);
INSERT INTO "User" VALUES (22, 'MEM335825', 'Maurice', 'Sinyolo', '614189/11/1', 'House 1342, Off Kalusha Bwalya Road, Kanyama Site & Service, Lusaka', 'MALE', Sun May 26 1974 00:00:00 GMT+0200 (South Africa Standard Time), '0977220657', 'mauricesinyolo@gmail.com', Fri Mar 07 2025 17:02:11 GMT+0200 (South Africa Standard Time), 'APPROVED', 'MEMBER', '', 'user_2sCpaNKjvaMNXyrv9EIdg8sReHn', false, NULL, 'https://utfs.io/f/NyYlP6Lagevk292vveI36lVguap1qzQCXbK9x5if0oSURwMA', 'https://utfs.io/f/NyYlP6LagevkbqPI3olfreN54uIRsDALx7zUFm1PJqtCkdB3', NULL);
INSERT INTO "User" VALUES (15, 'MEM726066', 'kennedy', 'mwembeshi', '724867/11/1', '5085 luanshya road, Villa Elizabetha', 'MALE', Mon Aug 28 1978 00:00:00 GMT+0200 (South Africa Standard Time), '0974808655', 'kennedybiz01@gmail.com', Fri Feb 14 2025 11:15:36 GMT+0200 (South Africa Standard Time), 'APPROVED', 'MEMBER', '', 'user_2szlvMjKdI2h9au8hX82AakN83u', false, NULL, NULL, NULL, 'https://utfs.io/f/NyYlP6LagevkdE7mBZcnQui2JkZCjgVMl7sBH851PFAOI3fy');
INSERT INTO "User" VALUES (4, 'MEM894466', 'Isaac', 'Mwale ', '730479/11/1', '1212/1 kabangwe ', 'MALE', Thu Jul 31 1980 00:00:00 GMT+0200 (South Africa Standard Time), '0966901811', 'Mwaleisaac50@gmail.com', Fri Jan 31 2025 08:13:05 GMT+0200 (South Africa Standard Time), 'APPROVED', 'KYC_APPROVER', '', 'user_2sNl9sFBor1iO3C5iXTufc98YRp', false, NULL, NULL, NULL, NULL);
INSERT INTO "User" VALUES (1, 'MEM474038', 'Clifton', 'Masua', '331548/67/1', 'A2409 KWAMWENA, LUSAKA', 'MALE', Wed Mar 23 1977 18:37:31 GMT+0200 (South Africa Standard Time), '+260950004400', 'clifton.masua@gmail.com', Thu Jan 23 2025 18:36:02 GMT+0200 (South Africa Standard Time), 'APPROVED', 'ADMIN', '', 'user_2rUsEFXa8sBwVuWosQIjB4En9Kp', false, NULL, NULL, NULL, NULL);
INSERT INTO "User" VALUES (5, 'MEM478532', 'Mweene', 'Musanu', '720319/11/1', 'House NO. 2007 MUTUBU ROAD CHELSTONELUSAKA, Lusaka 10100', 'MALE', Wed Jan 02 1980 09:01:05 GMT+0200 (South Africa Standard Time), '+260979644504', 'mmusanu@gmail.com', Sun Feb 02 2025 09:09:48 GMT+0200 (South Africa Standard Time), 'APPROVED', 'MEMBER', '', 'user_2sTUldAL7YMHNEPDzlMQSkgfdOP', false, NULL, NULL, NULL, NULL);
INSERT INTO "User" VALUES (6, 'MEM409014', 'Nonde', 'Musawa', '133093/18/1', 'Plot 1282/33a Meanwood Ndeke Village, Lusaka', 'MALE', Sat Dec 15 1979 00:00:00 GMT+0200 (South Africa Standard Time), '+260974301640', 'nondemusawa@gmail.com', Mon Feb 03 2025 10:05:47 GMT+0200 (South Africa Standard Time), 'APPROVED', 'MEMBER', '', 'user_2sW8BQ8c0xB91OLgbyzhU833ZSl', false, NULL, NULL, NULL, NULL);
INSERT INTO "User" VALUES (13, 'MEM298718', 'Sililo ', 'Mabiya', '720352/11/1', 'Plot 12531/M sub B off Kasama Road Kafue', 'MALE', Fri Feb 16 1979 00:00:00 GMT+0200 (South Africa Standard Time), '0978980291', 'smabiya@gmail.com', Wed Feb 05 2025 09:44:44 GMT+0200 (South Africa Standard Time), 'APPROVED', 'ADMIN', '', 'user_2sc32hRtxQ36DQiuJAQNLPTZ78y', false, NULL, NULL, NULL, 'https://utfs.io/f/NyYlP6LagevkDjsEqUDf3MUZ0F7gct9vYPnl4mxpz1riQdEk');
INSERT INTO "User" VALUES (12, 'MEM482446', 'Lisulo', 'Likando', '706515/11/1', 'Garden Park off Mumbwa road ', 'MALE', Thu Jun 22 1978 00:00:00 GMT+0200 (South Africa Standard Time), '0977561719', 'joylls2009@gmail.com', Wed Feb 05 2025 09:09:57 GMT+0200 (South Africa Standard Time), 'APPROVED', 'MEMBER', '', 'user_2sNxcu23kSiJ2CnFTsiF6KYsUVs', false, NULL, 'https://utfs.io/f/NyYlP6LagevkxxyahE1slBECi30qn47OZyPVKaju1GvfoHhb', 'https://utfs.io/f/NyYlP6LagevkeRPMUCSK3qn4xSPYXjuJCtb9i70AzMrWs1lo', NULL);
INSERT INTO "User" VALUES (14, 'MEM465218', 'Samuel ', 'Mate', '313794/61/1', 'Kabwata Lusaka ', 'MALE', Mon Apr 09 1979 00:00:00 GMT+0200 (South Africa Standard Time), '+260974111199', 'nyambe.mate@gmail.com', Wed Feb 12 2025 15:51:55 GMT+0200 (South Africa Standard Time), 'APPROVED', 'MEMBER', '', 'user_2swXpriIfkozBDoX9yfXaGpUT9U', false, NULL, NULL, NULL, 'https://utfs.io/f/NyYlP6LagevkyGc0cAb38lWLqx61IcfvJTKzZMkhDoubpHwQ');
INSERT INTO "User" VALUES (2, 'MEM215453', 'George', 'Masheke', '122770/18/1', 'Plot number: 724/855', 'MALE', Tue Feb 28 1978 00:00:00 GMT+0200 (South Africa Standard Time), '+260979791153', 'mashekeg1978@gmail.com', Thu Jan 23 2025 20:41:18 GMT+0200 (South Africa Standard Time), 'APPROVED', 'MEMBER', '', 'user_2s2bpLqjdr4NoJk57ZjpjPZp5dI', false, NULL, NULL, NULL, NULL);
INSERT INTO "User" VALUES (11, 'MEM983199', 'Enock', 'Simukonde ', '116837/77/1', 'PP2/840 chachacha mukuba road kitwe', 'MALE', Wed Apr 25 1979 00:00:00 GMT+0200 (South Africa Standard Time), '0971545599', 'enock.simukonde@gmail.com', Tue Feb 04 2025 12:44:54 GMT+0200 (South Africa Standard Time), 'APPROVED', 'LOAN_APPROVER', '', 'user_2sNj1julPma5VY2ki76oun38dEs', false, NULL, NULL, NULL, NULL);
INSERT INTO "User" VALUES (16, 'MEM210322', 'Florence ', 'NZILA ', '214757/71/', '102 Gashi Avenue, Mufulira, Zambia', 'FEMALE', Sun Dec 16 1979 20:18:42 GMT+0200 (South Africa Standard Time), '+260976854411', 'florencenzila6@gmail.com', Sun Feb 16 2025 20:30:43 GMT+0200 (South Africa Standard Time), 'APPROVED', 'MEMBER', '', 'user_2t5s1SRl7WvDDYEauaQ6rIS8826', false, NULL, NULL, NULL, 'https://utfs.io/f/NyYlP6LagevkSC5fYW3VrPK7feQnH2ydp9aWEtiYJU6g5LIj');


-- Table structure for ContributionAllocation
DROP TABLE IF EXISTS "ContributionAllocation" CASCADE;
CREATE TABLE "ContributionAllocation" (
  "id" integer NOT NULL,
  "userId" integer NOT NULL,
  "contributionId" integer NOT NULL,
  "month" timestamp without time zone NOT NULL,
  "amount" double precision NOT NULL
);

-- Data for ContributionAllocation
INSERT INTO "ContributionAllocation" VALUES (1, 1, 1, Mon Feb 24 2025 12:08:21 GMT+0200 (South Africa Standard Time), 200);
INSERT INTO "ContributionAllocation" VALUES (2, 1, 40, Tue Mar 04 2025 09:46:56 GMT+0200 (South Africa Standard Time), 200);
INSERT INTO "ContributionAllocation" VALUES (3, 1, 40, Fri Apr 04 2025 09:46:56 GMT+0200 (South Africa Standard Time), 200);
INSERT INTO "ContributionAllocation" VALUES (4, 1, 41, Tue Mar 04 2025 09:47:02 GMT+0200 (South Africa Standard Time), 200);
INSERT INTO "ContributionAllocation" VALUES (5, 1, 42, Tue Mar 04 2025 09:47:10 GMT+0200 (South Africa Standard Time), 200);
INSERT INTO "ContributionAllocation" VALUES (6, 1, 1, Tue Mar 04 2025 09:47:27 GMT+0200 (South Africa Standard Time), 200);
INSERT INTO "ContributionAllocation" VALUES (7, 1, 43, Mon Feb 24 2025 02:00:00 GMT+0200 (South Africa Standard Time), 200);
INSERT INTO "ContributionAllocation" VALUES (8, 1, 52, Sat Mar 08 2025 14:56:40 GMT+0200 (South Africa Standard Time), 200);
INSERT INTO "ContributionAllocation" VALUES (9, 1, 52, Sat Mar 08 2025 14:56:40 GMT+0200 (South Africa Standard Time), 200);


-- Table structure for Account
DROP TABLE IF EXISTS "Account" CASCADE;
CREATE TABLE "Account" (
  "id" text NOT NULL,
  "userId" integer NOT NULL,
  "type" text NOT NULL,
  "provider" text NOT NULL,
  "providerAccountId" text NOT NULL,
  "refresh_token" text,
  "access_token" text,
  "expires_at" integer,
  "token_type" text,
  "scope" text,
  "id_token" text,
  "session_state" text
);


-- Table structure for BankAccount
DROP TABLE IF EXISTS "BankAccount" CASCADE;
CREATE TABLE "BankAccount" (
  "id" integer NOT NULL,
  "userId" integer NOT NULL,
  "accountName" text NOT NULL,
  "accountNumber" text NOT NULL,
  "bankId" integer NOT NULL
);

-- Data for BankAccount
INSERT INTO "BankAccount" VALUES (1, 1, 'Clifton Masua', '1139440100154', 1);


-- Table structure for Session
DROP TABLE IF EXISTS "Session" CASCADE;
CREATE TABLE "Session" (
  "id" text NOT NULL,
  "sessionToken" text NOT NULL,
  "userId" integer NOT NULL,
  "expires" timestamp without time zone NOT NULL
);

