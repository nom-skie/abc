--
-- PostgreSQL database dump
--

\restrict N35RRTUOegtrDb8NF52tccRf0AxOGYUrFetMK3acNZo5tzdnuAuxtdZZWUjt5Hm

-- Dumped from database version 18.7
-- Dumped by pg_dump version 18.7

-- Started on 2026-12-16 01:27:41

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- TOC entry 249 (class 1255 OID 17374)
-- Name: logs_readonly(); Type: FUNCTION; Schema: public; Owner: jayson
--

CREATE FUNCTION public.logs_readonly() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
begin
	if tg_op = 'UPDATE' then
		if new.user_id is null
		   and (new.log_id, new.username, new.action, new.entity_type, new.entity_id, new.description, new.created_at)
		       is not distinct from
		       (old.log_id, old.username, old.action, old.entity_type, old.entity_id, old.description, old.created_at)
		then
			return new;
		end if;
	end if;
	raise exception 'logs is append-only';
end;
$$;


ALTER FUNCTION public.logs_readonly() OWNER TO jayson;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- TOC entry 228 (class 1259 OID 17403)
-- Name: address; Type: TABLE; Schema: public; Owner: jayson
--

CREATE TABLE public.address (
    address_id integer NOT NULL,
    municipality_id integer NOT NULL,
    barangay character varying(100),
    street text
);


ALTER TABLE public.address OWNER TO jayson;

--
-- TOC entry 227 (class 1259 OID 17402)
-- Name: address_address_id_seq; Type: SEQUENCE; Schema: public; Owner: jayson
--

ALTER TABLE public.address ALTER COLUMN address_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.address_address_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 236 (class 1259 OID 17477)
-- Name: animal_ownership; Type: TABLE; Schema: public; Owner: jayson
--

CREATE TABLE public.animal_ownership (
    ownership_id integer NOT NULL,
    label character varying(50) NOT NULL
);


ALTER TABLE public.animal_ownership OWNER TO jayson;

--
-- TOC entry 235 (class 1259 OID 17476)
-- Name: animal_ownership_ownership_id_seq; Type: SEQUENCE; Schema: public; Owner: jayson
--

ALTER TABLE public.animal_ownership ALTER COLUMN ownership_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.animal_ownership_ownership_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 232 (class 1259 OID 17457)
-- Name: animal_type; Type: TABLE; Schema: public; Owner: jayson
--

CREATE TABLE public.animal_type (
    animal_type_id integer NOT NULL,
    animal_name character varying(100) NOT NULL
);


ALTER TABLE public.animal_type OWNER TO jayson;

--
-- TOC entry 231 (class 1259 OID 17456)
-- Name: animal_type_animal_type_id_seq; Type: SEQUENCE; Schema: public; Owner: jayson
--

ALTER TABLE public.animal_type ALTER COLUMN animal_type_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.animal_type_animal_type_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 240 (class 1259 OID 17525)
-- Name: appointment; Type: TABLE; Schema: public; Owner: jayson
--

CREATE TABLE public.appointment (
    appt_id integer NOT NULL,
    exposure_id integer NOT NULL,
    appt_date date NOT NULL,
    appt_time time without time zone NOT NULL,
    purpose text DEFAULT 'Vaccination follow-up'::text NOT NULL,
    status character varying(50) DEFAULT 'Pending'::character varying NOT NULL,
    notes text,
    reminder_sent boolean DEFAULT false NOT NULL,
    CONSTRAINT appointment_status_check CHECK (((status)::text = ANY ((ARRAY['Pending'::character varying, 'Completed'::character varying, 'Cancelled'::character varying])::text[])))
);


ALTER TABLE public.appointment OWNER TO jayson;

--
-- TOC entry 239 (class 1259 OID 17524)
-- Name: appointment_appt_id_seq; Type: SEQUENCE; Schema: public; Owner: jayson
--

ALTER TABLE public.appointment ALTER COLUMN appt_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.appointment_appt_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 244 (class 1259 OID 17562)
-- Name: bill; Type: TABLE; Schema: public; Owner: jayson
--

CREATE TABLE public.bill (
    bill_id integer NOT NULL,
    patient_id integer NOT NULL,
    exposure_id integer NOT NULL,
    service_id integer NOT NULL,
    amount numeric(12,2) NOT NULL,
    discount_type character varying(20) DEFAULT 'None'::character varying NOT NULL,
    discount_amount numeric(12,2) DEFAULT 0 NOT NULL,
    net_amount numeric(12,2) GENERATED ALWAYS AS ((amount - discount_amount)) STORED,
    method character varying(50) NOT NULL,
    ref_no character varying(100),
    payment_date date DEFAULT CURRENT_DATE NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT bill_discount_type_check CHECK (((discount_type)::text = ANY ((ARRAY['None'::character varying, 'PWD'::character varying, 'Senior'::character varying, 'PhilHealth'::character varying])::text[]))),
    CONSTRAINT bill_method_check CHECK (((method)::text = ANY ((ARRAY['Cash'::character varying, 'Online payment'::character varying, 'Card'::character varying])::text[]))),
    CONSTRAINT chk_bill_amount CHECK ((amount >= (0)::numeric)),
    CONSTRAINT chk_bill_discount CHECK (((discount_amount >= (0)::numeric) AND (discount_amount <= amount))),
    CONSTRAINT chk_bill_ref CHECK ((((method)::text = 'Cash'::text) OR (ref_no IS NOT NULL)))
);


ALTER TABLE public.bill OWNER TO jayson;

--
-- TOC entry 243 (class 1259 OID 17561)
-- Name: bill_bill_id_seq; Type: SEQUENCE; Schema: public; Owner: jayson
--

ALTER TABLE public.bill ALTER COLUMN bill_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.bill_bill_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 246 (class 1259 OID 17648)
-- Name: card_type; Type: TABLE; Schema: public; Owner: jayson
--

CREATE TABLE public.card_type (
    card_id integer NOT NULL,
    card_name character varying(50) NOT NULL,
    is_active boolean DEFAULT true NOT NULL
);


ALTER TABLE public.card_type OWNER TO jayson;

--
-- TOC entry 245 (class 1259 OID 17647)
-- Name: card_type_card_id_seq; Type: SEQUENCE; Schema: public; Owner: jayson
--

ALTER TABLE public.card_type ALTER COLUMN card_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.card_type_card_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 238 (class 1259 OID 17487)
-- Name: exposure; Type: TABLE; Schema: public; Owner: jayson
--

CREATE TABLE public.exposure (
    exposure_id integer NOT NULL,
    patient_id integer NOT NULL,
    exposure_type_id integer NOT NULL,
    animal_type_id integer,
    exposure_date date NOT NULL,
    animal_ownership_id integer,
    who_category smallint NOT NULL,
    weight numeric(6,2),
    is_bleeding boolean,
    notes text,
    CONSTRAINT chk_exposure_weight CHECK ((weight > (0)::numeric)),
    CONSTRAINT exposure_exposure_date_check CHECK ((exposure_date <= CURRENT_DATE)),
    CONSTRAINT exposure_who_category_check CHECK ((who_category = ANY (ARRAY[1, 2, 3])))
);


ALTER TABLE public.exposure OWNER TO jayson;

--
-- TOC entry 237 (class 1259 OID 17486)
-- Name: exposure_exposure_id_seq; Type: SEQUENCE; Schema: public; Owner: jayson
--

ALTER TABLE public.exposure ALTER COLUMN exposure_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.exposure_exposure_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 234 (class 1259 OID 17467)
-- Name: exposure_type; Type: TABLE; Schema: public; Owner: jayson
--

CREATE TABLE public.exposure_type (
    exposure_type_id integer NOT NULL,
    type_name character varying(50) NOT NULL
);


ALTER TABLE public.exposure_type OWNER TO jayson;

--
-- TOC entry 233 (class 1259 OID 17466)
-- Name: exposure_type_exposure_type_id_seq; Type: SEQUENCE; Schema: public; Owner: jayson
--

ALTER TABLE public.exposure_type ALTER COLUMN exposure_type_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.exposure_type_exposure_type_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 222 (class 1259 OID 17357)
-- Name: logs; Type: TABLE; Schema: public; Owner: jayson
--

CREATE TABLE public.logs (
    log_id integer NOT NULL,
    user_id integer,
    username character varying(100),
    action character varying(100) NOT NULL,
    entity_type character varying(100),
    entity_id integer,
    description text,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT logs_action_check CHECK (((action)::text = ANY ((ARRAY['LOGIN'::character varying, 'LOGIN_FAILED'::character varying, 'LOGOUT'::character varying, 'CREATE'::character varying, 'UPDATE'::character varying, 'DELETE'::character varying])::text[])))
);


ALTER TABLE public.logs OWNER TO jayson;

--
-- TOC entry 221 (class 1259 OID 17356)
-- Name: logs_log_id_seq; Type: SEQUENCE; Schema: public; Owner: jayson
--

ALTER TABLE public.logs ALTER COLUMN log_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.logs_log_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 226 (class 1259 OID 17387)
-- Name: municipality; Type: TABLE; Schema: public; Owner: jayson
--

CREATE TABLE public.municipality (
    municipality_id integer NOT NULL,
    province_id integer NOT NULL,
    municipality_name character varying(100) NOT NULL
);


ALTER TABLE public.municipality OWNER TO jayson;

--
-- TOC entry 225 (class 1259 OID 17386)
-- Name: municipality_municipality_id_seq; Type: SEQUENCE; Schema: public; Owner: jayson
--

ALTER TABLE public.municipality ALTER COLUMN municipality_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.municipality_municipality_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 230 (class 1259 OID 17418)
-- Name: patient; Type: TABLE; Schema: public; Owner: jayson
--

CREATE TABLE public.patient (
    patient_id integer NOT NULL,
    first_name character varying(100) NOT NULL,
    last_name character varying(100) NOT NULL,
    middle_name character varying(100),
    sex character varying(30) NOT NULL,
    birth_date date,
    contact_no character varying(15),
    email character varying(100),
    address_id integer,
    allergies text,
    has_hypertension boolean,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT patient_birth_date_check CHECK ((birth_date <= CURRENT_DATE)),
    CONSTRAINT patient_sex_check CHECK (((sex)::text = ANY ((ARRAY['Male'::character varying, 'Female'::character varying])::text[])))
);


ALTER TABLE public.patient OWNER TO jayson;

--
-- TOC entry 248 (class 1259 OID 17660)
-- Name: patient_card; Type: TABLE; Schema: public; Owner: jayson
--

CREATE TABLE public.patient_card (
    id integer NOT NULL,
    patient_id integer NOT NULL,
    id_type integer,
    id_number character varying(100) NOT NULL,
    expiry_date date
);


ALTER TABLE public.patient_card OWNER TO jayson;

--
-- TOC entry 247 (class 1259 OID 17659)
-- Name: patient_card_id_seq; Type: SEQUENCE; Schema: public; Owner: jayson
--

ALTER TABLE public.patient_card ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.patient_card_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 229 (class 1259 OID 17417)
-- Name: patient_patient_id_seq; Type: SEQUENCE; Schema: public; Owner: jayson
--

ALTER TABLE public.patient ALTER COLUMN patient_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.patient_patient_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 224 (class 1259 OID 17377)
-- Name: province; Type: TABLE; Schema: public; Owner: jayson
--

CREATE TABLE public.province (
    province_id integer NOT NULL,
    province_name character varying(100) NOT NULL
);


ALTER TABLE public.province OWNER TO jayson;

--
-- TOC entry 223 (class 1259 OID 17376)
-- Name: province_province_id_seq; Type: SEQUENCE; Schema: public; Owner: jayson
--

ALTER TABLE public.province ALTER COLUMN province_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.province_province_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 242 (class 1259 OID 17547)
-- Name: service; Type: TABLE; Schema: public; Owner: jayson
--

CREATE TABLE public.service (
    service_id integer NOT NULL,
    service_name character varying(100) NOT NULL,
    unit_price numeric(12,2) DEFAULT 0 NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    CONSTRAINT service_unit_price_check CHECK ((unit_price >= (0)::numeric))
);


ALTER TABLE public.service OWNER TO jayson;

--
-- TOC entry 241 (class 1259 OID 17546)
-- Name: service_service_id_seq; Type: SEQUENCE; Schema: public; Owner: jayson
--

ALTER TABLE public.service ALTER COLUMN service_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.service_service_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 220 (class 1259 OID 17339)
-- Name: users; Type: TABLE; Schema: public; Owner: jayson
--

CREATE TABLE public.users (
    user_id integer NOT NULL,
    username character varying(100) NOT NULL,
    name character varying(200) NOT NULL,
    role character varying(50) NOT NULL,
    password_hash text NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT users_role_check CHECK (((role)::text = ANY ((ARRAY['admin'::character varying, 'staff'::character varying])::text[])))
);


ALTER TABLE public.users OWNER TO jayson;

--
-- TOC entry 219 (class 1259 OID 17338)
-- Name: users_user_id_seq; Type: SEQUENCE; Schema: public; Owner: jayson
--

ALTER TABLE public.users ALTER COLUMN user_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.users_user_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 5190 (class 0 OID 17403)
-- Dependencies: 228
-- Data for Name: address; Type: TABLE DATA; Schema: public; Owner: jayson
--

COPY public.address (address_id, municipality_id, barangay, street) FROM stdin;
\.


--
-- TOC entry 5198 (class 0 OID 17477)
-- Dependencies: 236
-- Data for Name: animal_ownership; Type: TABLE DATA; Schema: public; Owner: jayson
--

COPY public.animal_ownership (ownership_id, label) FROM stdin;
1	Owned
2	Stray
3	Unknown
4	Not applicable
\.


--
-- TOC entry 5194 (class 0 OID 17457)
-- Dependencies: 232
-- Data for Name: animal_type; Type: TABLE DATA; Schema: public; Owner: jayson
--

COPY public.animal_type (animal_type_id, animal_name) FROM stdin;
1	Dog
2	Cat
4	Monkey
5	Rat
3	Bat
\.


--
-- TOC entry 5202 (class 0 OID 17525)
-- Dependencies: 240
-- Data for Name: appointment; Type: TABLE DATA; Schema: public; Owner: jayson
--

COPY public.appointment (appt_id, exposure_id, appt_date, appt_time, purpose, status, notes, reminder_sent) FROM stdin;
\.


--
-- TOC entry 5206 (class 0 OID 17562)
-- Dependencies: 244
-- Data for Name: bill; Type: TABLE DATA; Schema: public; Owner: jayson
--

COPY public.bill (bill_id, patient_id, exposure_id, service_id, amount, discount_type, discount_amount, method, ref_no, payment_date, created_at) FROM stdin;
\.


--
-- TOC entry 5208 (class 0 OID 17648)
-- Dependencies: 246
-- Data for Name: card_type; Type: TABLE DATA; Schema: public; Owner: jayson
--

COPY public.card_type (card_id, card_name, is_active) FROM stdin;
1	Senior Citizen ID	t
2	PWD ID	t
3	PhilHealth ID	t
\.


--
-- TOC entry 5200 (class 0 OID 17487)
-- Dependencies: 238
-- Data for Name: exposure; Type: TABLE DATA; Schema: public; Owner: jayson
--

COPY public.exposure (exposure_id, patient_id, exposure_type_id, animal_type_id, exposure_date, animal_ownership_id, who_category, weight, is_bleeding, notes) FROM stdin;
\.


--
-- TOC entry 5196 (class 0 OID 17467)
-- Dependencies: 234
-- Data for Name: exposure_type; Type: TABLE DATA; Schema: public; Owner: jayson
--

COPY public.exposure_type (exposure_type_id, type_name) FROM stdin;
1	Lick
2	Scratch
3	Bite
\.


--
-- TOC entry 5184 (class 0 OID 17357)
-- Dependencies: 222
-- Data for Name: logs; Type: TABLE DATA; Schema: public; Owner: jayson
--

COPY public.logs (log_id, user_id, username, action, entity_type, entity_id, description, created_at) FROM stdin;
\.


--
-- TOC entry 5188 (class 0 OID 17387)
-- Dependencies: 226
-- Data for Name: municipality; Type: TABLE DATA; Schema: public; Owner: jayson
--

COPY public.municipality (municipality_id, province_id, municipality_name) FROM stdin;
1	1	Allen
2	1	Biri
3	1	Bobon
4	1	Capul
5	1	Catarman
6	1	Catubig
7	1	Gamay
8	1	Laoang
9	1	Lapinig
10	1	Las Navas
11	1	Lavezares
12	1	Lope de Vega
13	1	Mapanas
14	1	Mondragon
15	1	Palapag
16	1	Pambujan
17	1	Rosario
18	1	San Antonio
19	1	San Isidro
20	1	San Jose
21	1	San Roque
22	1	San Vicente
23	1	Silvino Lobos
24	1	Victoria
25	2	Arteche
26	2	Balangiga
27	2	Balangkayan
28	2	Can-avid
29	2	Dolores
30	2	General MacArthur
31	2	Giporlos
32	2	Guiuan
33	2	Hernani
34	2	Jipapad
35	2	Lawaan
36	2	Llorente
37	2	Maslog
38	2	Maydolong
39	2	Mercedes
40	2	Oras
41	2	Quinapondan
42	2	Salcedo
43	2	San Julian
44	2	San Policarpo
45	2	Sulat
46	2	Taft
\.


--
-- TOC entry 5192 (class 0 OID 17418)
-- Dependencies: 230
-- Data for Name: patient; Type: TABLE DATA; Schema: public; Owner: jayson
--

COPY public.patient (patient_id, first_name, last_name, middle_name, sex, birth_date, contact_no, email, address_id, allergies, has_hypertension, created_at) FROM stdin;
\.


--
-- TOC entry 5210 (class 0 OID 17660)
-- Dependencies: 248
-- Data for Name: patient_card; Type: TABLE DATA; Schema: public; Owner: jayson
--

COPY public.patient_card (id, patient_id, id_type, id_number, expiry_date) FROM stdin;
\.


--
-- TOC entry 5186 (class 0 OID 17377)
-- Dependencies: 224
-- Data for Name: province; Type: TABLE DATA; Schema: public; Owner: jayson
--

COPY public.province (province_id, province_name) FROM stdin;
1	Northern Samar
2	Eastern Samar
\.


--
-- TOC entry 5204 (class 0 OID 17547)
-- Dependencies: 242
-- Data for Name: service; Type: TABLE DATA; Schema: public; Owner: jayson
--

COPY public.service (service_id, service_name, unit_price, is_active) FROM stdin;
2	Vaccination	500.00	t
3	Wound assessment	300.00	t
4	Other	200.00	t
1	Consultation	300.00	t
\.


--
-- TOC entry 5182 (class 0 OID 17339)
-- Dependencies: 220
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: jayson
--

COPY public.users (user_id, username, name, role, password_hash, created_at) FROM stdin;
1	admin	Clinic Admin	admin	$2b$10$XbHrYkTBDEaYTOQh6pEljuySu0cOxEt3yFQ8kVqdHzLCtcv09GF3W	2026-12-13 20:58:53.541444+08
2	staff	Clinic Staff	staff	$2b$10$HMHqA41vrmPRCB0jLZxhL.GhxdnogZBbanYahEqwSwoyH6JyLZOTu	2026-12-15 18:37:27.917424+08
\.


--
-- TOC entry 5216 (class 0 OID 0)
-- Dependencies: 227
-- Name: address_address_id_seq; Type: SEQUENCE SET; Schema: public; Owner: jayson
--

SELECT pg_catalog.setval('public.address_address_id_seq', 1, false);


--
-- TOC entry 5217 (class 0 OID 0)
-- Dependencies: 235
-- Name: animal_ownership_ownership_id_seq; Type: SEQUENCE SET; Schema: public; Owner: jayson
--

SELECT pg_catalog.setval('public.animal_ownership_ownership_id_seq', 4, true);


--
-- TOC entry 5218 (class 0 OID 0)
-- Dependencies: 231
-- Name: animal_type_animal_type_id_seq; Type: SEQUENCE SET; Schema: public; Owner: jayson
--

SELECT pg_catalog.setval('public.animal_type_animal_type_id_seq', 5, true);


--
-- TOC entry 5219 (class 0 OID 0)
-- Dependencies: 239
-- Name: appointment_appt_id_seq; Type: SEQUENCE SET; Schema: public; Owner: jayson
--

SELECT pg_catalog.setval('public.appointment_appt_id_seq', 1, false);


--
-- TOC entry 5220 (class 0 OID 0)
-- Dependencies: 243
-- Name: bill_bill_id_seq; Type: SEQUENCE SET; Schema: public; Owner: jayson
--

SELECT pg_catalog.setval('public.bill_bill_id_seq', 1, false);


--
-- TOC entry 5221 (class 0 OID 0)
-- Dependencies: 245
-- Name: card_type_card_id_seq; Type: SEQUENCE SET; Schema: public; Owner: jayson
--

SELECT pg_catalog.setval('public.card_type_card_id_seq', 3, true);


--
-- TOC entry 5222 (class 0 OID 0)
-- Dependencies: 237
-- Name: exposure_exposure_id_seq; Type: SEQUENCE SET; Schema: public; Owner: jayson
--

SELECT pg_catalog.setval('public.exposure_exposure_id_seq', 1, false);


--
-- TOC entry 5223 (class 0 OID 0)
-- Dependencies: 233
-- Name: exposure_type_exposure_type_id_seq; Type: SEQUENCE SET; Schema: public; Owner: jayson
--

SELECT pg_catalog.setval('public.exposure_type_exposure_type_id_seq', 3, true);


--
-- TOC entry 5224 (class 0 OID 0)
-- Dependencies: 221
-- Name: logs_log_id_seq; Type: SEQUENCE SET; Schema: public; Owner: jayson
--

SELECT pg_catalog.setval('public.logs_log_id_seq', 1, false);


--
-- TOC entry 5225 (class 0 OID 0)
-- Dependencies: 225
-- Name: municipality_municipality_id_seq; Type: SEQUENCE SET; Schema: public; Owner: jayson
--

SELECT pg_catalog.setval('public.municipality_municipality_id_seq', 46, true);


--
-- TOC entry 5226 (class 0 OID 0)
-- Dependencies: 247
-- Name: patient_card_id_seq; Type: SEQUENCE SET; Schema: public; Owner: jayson
--

SELECT pg_catalog.setval('public.patient_card_id_seq', 1, false);


--
-- TOC entry 5227 (class 0 OID 0)
-- Dependencies: 229
-- Name: patient_patient_id_seq; Type: SEQUENCE SET; Schema: public; Owner: jayson
--

SELECT pg_catalog.setval('public.patient_patient_id_seq', 1, false);


--
-- TOC entry 5228 (class 0 OID 0)
-- Dependencies: 223
-- Name: province_province_id_seq; Type: SEQUENCE SET; Schema: public; Owner: jayson
--

SELECT pg_catalog.setval('public.province_province_id_seq', 2, true);


--
-- TOC entry 5229 (class 0 OID 0)
-- Dependencies: 241
-- Name: service_service_id_seq; Type: SEQUENCE SET; Schema: public; Owner: jayson
--

SELECT pg_catalog.setval('public.service_service_id_seq', 4, true);


--
-- TOC entry 5230 (class 0 OID 0)
-- Dependencies: 219
-- Name: users_user_id_seq; Type: SEQUENCE SET; Schema: public; Owner: jayson
--

SELECT pg_catalog.setval('public.users_user_id_seq', 2, true);


--
-- TOC entry 4973 (class 2606 OID 17411)
-- Name: address address_pkey; Type: CONSTRAINT; Schema: public; Owner: jayson
--

ALTER TABLE ONLY public.address
    ADD CONSTRAINT address_pkey PRIMARY KEY (address_id);


--
-- TOC entry 4989 (class 2606 OID 17485)
-- Name: animal_ownership animal_ownership_label_key; Type: CONSTRAINT; Schema: public; Owner: jayson
--

ALTER TABLE ONLY public.animal_ownership
    ADD CONSTRAINT animal_ownership_label_key UNIQUE (label);


--
-- TOC entry 4991 (class 2606 OID 17483)
-- Name: animal_ownership animal_ownership_pkey; Type: CONSTRAINT; Schema: public; Owner: jayson
--

ALTER TABLE ONLY public.animal_ownership
    ADD CONSTRAINT animal_ownership_pkey PRIMARY KEY (ownership_id);


--
-- TOC entry 4981 (class 2606 OID 17465)
-- Name: animal_type animal_type_animal_name_key; Type: CONSTRAINT; Schema: public; Owner: jayson
--

ALTER TABLE ONLY public.animal_type
    ADD CONSTRAINT animal_type_animal_name_key UNIQUE (animal_name);


--
-- TOC entry 4983 (class 2606 OID 17463)
-- Name: animal_type animal_type_pkey; Type: CONSTRAINT; Schema: public; Owner: jayson
--

ALTER TABLE ONLY public.animal_type
    ADD CONSTRAINT animal_type_pkey PRIMARY KEY (animal_type_id);


--
-- TOC entry 4998 (class 2606 OID 17540)
-- Name: appointment appointment_pkey; Type: CONSTRAINT; Schema: public; Owner: jayson
--

ALTER TABLE ONLY public.appointment
    ADD CONSTRAINT appointment_pkey PRIMARY KEY (appt_id);


--
-- TOC entry 5006 (class 2606 OID 17586)
-- Name: bill bill_pkey; Type: CONSTRAINT; Schema: public; Owner: jayson
--

ALTER TABLE ONLY public.bill
    ADD CONSTRAINT bill_pkey PRIMARY KEY (bill_id);


--
-- TOC entry 5010 (class 2606 OID 17658)
-- Name: card_type card_type_card_name_key; Type: CONSTRAINT; Schema: public; Owner: jayson
--

ALTER TABLE ONLY public.card_type
    ADD CONSTRAINT card_type_card_name_key UNIQUE (card_name);


--
-- TOC entry 5012 (class 2606 OID 17656)
-- Name: card_type card_type_pkey; Type: CONSTRAINT; Schema: public; Owner: jayson
--

ALTER TABLE ONLY public.card_type
    ADD CONSTRAINT card_type_pkey PRIMARY KEY (card_id);


--
-- TOC entry 4993 (class 2606 OID 17501)
-- Name: exposure exposure_pkey; Type: CONSTRAINT; Schema: public; Owner: jayson
--

ALTER TABLE ONLY public.exposure
    ADD CONSTRAINT exposure_pkey PRIMARY KEY (exposure_id);


--
-- TOC entry 4985 (class 2606 OID 17473)
-- Name: exposure_type exposure_type_pkey; Type: CONSTRAINT; Schema: public; Owner: jayson
--

ALTER TABLE ONLY public.exposure_type
    ADD CONSTRAINT exposure_type_pkey PRIMARY KEY (exposure_type_id);


--
-- TOC entry 4987 (class 2606 OID 17475)
-- Name: exposure_type exposure_type_type_name_key; Type: CONSTRAINT; Schema: public; Owner: jayson
--

ALTER TABLE ONLY public.exposure_type
    ADD CONSTRAINT exposure_type_type_name_key UNIQUE (type_name);


--
-- TOC entry 4962 (class 2606 OID 17368)
-- Name: logs logs_pkey; Type: CONSTRAINT; Schema: public; Owner: jayson
--

ALTER TABLE ONLY public.logs
    ADD CONSTRAINT logs_pkey PRIMARY KEY (log_id);


--
-- TOC entry 4969 (class 2606 OID 17394)
-- Name: municipality municipality_pkey; Type: CONSTRAINT; Schema: public; Owner: jayson
--

ALTER TABLE ONLY public.municipality
    ADD CONSTRAINT municipality_pkey PRIMARY KEY (municipality_id);


--
-- TOC entry 4971 (class 2606 OID 17396)
-- Name: municipality municipality_province_id_municipality_name_key; Type: CONSTRAINT; Schema: public; Owner: jayson
--

ALTER TABLE ONLY public.municipality
    ADD CONSTRAINT municipality_province_id_municipality_name_key UNIQUE (province_id, municipality_name);


--
-- TOC entry 5014 (class 2606 OID 17669)
-- Name: patient_card patient_card_patient_id_id_type_key; Type: CONSTRAINT; Schema: public; Owner: jayson
--

ALTER TABLE ONLY public.patient_card
    ADD CONSTRAINT patient_card_patient_id_id_type_key UNIQUE (patient_id, id_type);


--
-- TOC entry 5016 (class 2606 OID 17667)
-- Name: patient_card patient_card_pkey; Type: CONSTRAINT; Schema: public; Owner: jayson
--

ALTER TABLE ONLY public.patient_card
    ADD CONSTRAINT patient_card_pkey PRIMARY KEY (id);


--
-- TOC entry 4978 (class 2606 OID 17432)
-- Name: patient patient_pkey; Type: CONSTRAINT; Schema: public; Owner: jayson
--

ALTER TABLE ONLY public.patient
    ADD CONSTRAINT patient_pkey PRIMARY KEY (patient_id);


--
-- TOC entry 4964 (class 2606 OID 17383)
-- Name: province province_pkey; Type: CONSTRAINT; Schema: public; Owner: jayson
--

ALTER TABLE ONLY public.province
    ADD CONSTRAINT province_pkey PRIMARY KEY (province_id);


--
-- TOC entry 4966 (class 2606 OID 17385)
-- Name: province province_province_name_key; Type: CONSTRAINT; Schema: public; Owner: jayson
--

ALTER TABLE ONLY public.province
    ADD CONSTRAINT province_province_name_key UNIQUE (province_name);


--
-- TOC entry 5002 (class 2606 OID 17558)
-- Name: service service_pkey; Type: CONSTRAINT; Schema: public; Owner: jayson
--

ALTER TABLE ONLY public.service
    ADD CONSTRAINT service_pkey PRIMARY KEY (service_id);


--
-- TOC entry 5004 (class 2606 OID 17560)
-- Name: service service_service_name_key; Type: CONSTRAINT; Schema: public; Owner: jayson
--

ALTER TABLE ONLY public.service
    ADD CONSTRAINT service_service_name_key UNIQUE (service_name);


--
-- TOC entry 4996 (class 2606 OID 17503)
-- Name: exposure uq_exposure_patient; Type: CONSTRAINT; Schema: public; Owner: jayson
--

ALTER TABLE ONLY public.exposure
    ADD CONSTRAINT uq_exposure_patient UNIQUE (exposure_id, patient_id);


--
-- TOC entry 5018 (class 2606 OID 17682)
-- Name: patient_card uq_patient_card_patient_type; Type: CONSTRAINT; Schema: public; Owner: jayson
--

ALTER TABLE ONLY public.patient_card
    ADD CONSTRAINT uq_patient_card_patient_type UNIQUE (patient_id, id_type);


--
-- TOC entry 4956 (class 2606 OID 17353)
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: jayson
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (user_id);


--
-- TOC entry 4958 (class 2606 OID 17355)
-- Name: users users_username_key; Type: CONSTRAINT; Schema: public; Owner: jayson
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_username_key UNIQUE (username);


--
-- TOC entry 4974 (class 1259 OID 17603)
-- Name: idx_address_municipality; Type: INDEX; Schema: public; Owner: jayson
--

CREATE INDEX idx_address_municipality ON public.address USING btree (municipality_id);


--
-- TOC entry 4999 (class 1259 OID 17610)
-- Name: idx_appointment_due; Type: INDEX; Schema: public; Owner: jayson
--

CREATE INDEX idx_appointment_due ON public.appointment USING btree (appt_date) WHERE ((status)::text = 'Pending'::text);


--
-- TOC entry 5000 (class 1259 OID 17609)
-- Name: idx_appointment_exposure; Type: INDEX; Schema: public; Owner: jayson
--

CREATE INDEX idx_appointment_exposure ON public.appointment USING btree (exposure_id);


--
-- TOC entry 5007 (class 1259 OID 17612)
-- Name: idx_bill_exposure_patient; Type: INDEX; Schema: public; Owner: jayson
--

CREATE INDEX idx_bill_exposure_patient ON public.bill USING btree (exposure_id, patient_id);


--
-- TOC entry 5008 (class 1259 OID 17611)
-- Name: idx_bill_patient; Type: INDEX; Schema: public; Owner: jayson
--

CREATE INDEX idx_bill_patient ON public.bill USING btree (patient_id);


--
-- TOC entry 4994 (class 1259 OID 17608)
-- Name: idx_exposure_patient; Type: INDEX; Schema: public; Owner: jayson
--

CREATE INDEX idx_exposure_patient ON public.exposure USING btree (patient_id);


--
-- TOC entry 4959 (class 1259 OID 17607)
-- Name: idx_logs_created; Type: INDEX; Schema: public; Owner: jayson
--

CREATE INDEX idx_logs_created ON public.logs USING btree (created_at DESC);


--
-- TOC entry 4960 (class 1259 OID 17606)
-- Name: idx_logs_user; Type: INDEX; Schema: public; Owner: jayson
--

CREATE INDEX idx_logs_user ON public.logs USING btree (user_id);


--
-- TOC entry 4967 (class 1259 OID 17602)
-- Name: idx_municipality_province; Type: INDEX; Schema: public; Owner: jayson
--

CREATE INDEX idx_municipality_province ON public.municipality USING btree (province_id);


--
-- TOC entry 4975 (class 1259 OID 17604)
-- Name: idx_patient_address; Type: INDEX; Schema: public; Owner: jayson
--

CREATE INDEX idx_patient_address ON public.patient USING btree (address_id);


--
-- TOC entry 4976 (class 1259 OID 17605)
-- Name: idx_patient_name; Type: INDEX; Schema: public; Owner: jayson
--

CREATE INDEX idx_patient_name ON public.patient USING btree (last_name, first_name);


--
-- TOC entry 4979 (class 1259 OID 17680)
-- Name: uq_patient_name_birth; Type: INDEX; Schema: public; Owner: jayson
--

CREATE UNIQUE INDEX uq_patient_name_birth ON public.patient USING btree (lower(TRIM(BOTH FROM first_name)), lower(TRIM(BOTH FROM last_name)), birth_date) NULLS NOT DISTINCT;


--
-- TOC entry 5033 (class 2620 OID 17375)
-- Name: logs logs_no_change; Type: TRIGGER; Schema: public; Owner: jayson
--

CREATE TRIGGER logs_no_change BEFORE DELETE OR UPDATE ON public.logs FOR EACH ROW EXECUTE FUNCTION public.logs_readonly();


--
-- TOC entry 5021 (class 2606 OID 17412)
-- Name: address address_municipality_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: jayson
--

ALTER TABLE ONLY public.address
    ADD CONSTRAINT address_municipality_id_fkey FOREIGN KEY (municipality_id) REFERENCES public.municipality(municipality_id);


--
-- TOC entry 5027 (class 2606 OID 17541)
-- Name: appointment appointment_exposure_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: jayson
--

ALTER TABLE ONLY public.appointment
    ADD CONSTRAINT appointment_exposure_id_fkey FOREIGN KEY (exposure_id) REFERENCES public.exposure(exposure_id);


--
-- TOC entry 5028 (class 2606 OID 17587)
-- Name: bill bill_patient_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: jayson
--

ALTER TABLE ONLY public.bill
    ADD CONSTRAINT bill_patient_id_fkey FOREIGN KEY (patient_id) REFERENCES public.patient(patient_id);


--
-- TOC entry 5029 (class 2606 OID 17592)
-- Name: bill bill_service_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: jayson
--

ALTER TABLE ONLY public.bill
    ADD CONSTRAINT bill_service_id_fkey FOREIGN KEY (service_id) REFERENCES public.service(service_id);


--
-- TOC entry 5023 (class 2606 OID 17519)
-- Name: exposure exposure_animal_ownership_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: jayson
--

ALTER TABLE ONLY public.exposure
    ADD CONSTRAINT exposure_animal_ownership_id_fkey FOREIGN KEY (animal_ownership_id) REFERENCES public.animal_ownership(ownership_id);


--
-- TOC entry 5024 (class 2606 OID 17514)
-- Name: exposure exposure_animal_type_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: jayson
--

ALTER TABLE ONLY public.exposure
    ADD CONSTRAINT exposure_animal_type_id_fkey FOREIGN KEY (animal_type_id) REFERENCES public.animal_type(animal_type_id);


--
-- TOC entry 5025 (class 2606 OID 17509)
-- Name: exposure exposure_exposure_type_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: jayson
--

ALTER TABLE ONLY public.exposure
    ADD CONSTRAINT exposure_exposure_type_id_fkey FOREIGN KEY (exposure_type_id) REFERENCES public.exposure_type(exposure_type_id);


--
-- TOC entry 5026 (class 2606 OID 17504)
-- Name: exposure exposure_patient_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: jayson
--

ALTER TABLE ONLY public.exposure
    ADD CONSTRAINT exposure_patient_id_fkey FOREIGN KEY (patient_id) REFERENCES public.patient(patient_id);


--
-- TOC entry 5030 (class 2606 OID 17597)
-- Name: bill fk_bill_exposure_patient; Type: FK CONSTRAINT; Schema: public; Owner: jayson
--

ALTER TABLE ONLY public.bill
    ADD CONSTRAINT fk_bill_exposure_patient FOREIGN KEY (exposure_id, patient_id) REFERENCES public.exposure(exposure_id, patient_id);


--
-- TOC entry 5019 (class 2606 OID 17369)
-- Name: logs logs_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: jayson
--

ALTER TABLE ONLY public.logs
    ADD CONSTRAINT logs_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(user_id) ON DELETE SET NULL;


--
-- TOC entry 5020 (class 2606 OID 17397)
-- Name: municipality municipality_province_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: jayson
--

ALTER TABLE ONLY public.municipality
    ADD CONSTRAINT municipality_province_id_fkey FOREIGN KEY (province_id) REFERENCES public.province(province_id);


--
-- TOC entry 5022 (class 2606 OID 17433)
-- Name: patient patient_address_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: jayson
--

ALTER TABLE ONLY public.patient
    ADD CONSTRAINT patient_address_id_fkey FOREIGN KEY (address_id) REFERENCES public.address(address_id);


--
-- TOC entry 5031 (class 2606 OID 17675)
-- Name: patient_card patient_card_id_type_fkey; Type: FK CONSTRAINT; Schema: public; Owner: jayson
--

ALTER TABLE ONLY public.patient_card
    ADD CONSTRAINT patient_card_id_type_fkey FOREIGN KEY (id_type) REFERENCES public.card_type(card_id);


--
-- TOC entry 5032 (class 2606 OID 17670)
-- Name: patient_card patient_card_patient_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: jayson
--

ALTER TABLE ONLY public.patient_card
    ADD CONSTRAINT patient_card_patient_id_fkey FOREIGN KEY (patient_id) REFERENCES public.patient(patient_id) ON DELETE CASCADE;


-- Completed on 2026-12-16 01:27:41

--
-- PostgreSQL database dump complete
--

\unrestrict N35RRTUOegtrDb8NF52tccRf0AxOGYUrFetMK3acNZo5tzdnuAuxtdZZWUjt5Hm

