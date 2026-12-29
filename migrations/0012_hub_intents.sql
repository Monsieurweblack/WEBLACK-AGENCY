-- Hub de talents — intentions de /commencer/ et champs de mise en relation.
--
-- STRICTEMENT ADDITIVE : aucune colonne modifiée ni supprimée, aucune ligne
-- réécrite. Les demandes et candidatures existantes restent lisibles ; une
-- demande antérieure sans intention est lue comme « organisation ».
--
-- À appliquer AVANT la mise en ligne du code qui l'accompagne (preview, puis
-- production) : voir DEPLOYMENT.md. Tant qu'elle ne l'est pas, le serveur
-- enregistre quand même les envois, réponses reprises dans le texte libre.

ALTER TABLE business_inquiries ADD COLUMN intent TEXT;          -- project | opportunity | organisation
ALTER TABLE business_inquiries ADD COLUMN details TEXT;         -- JSON contrôlé par DETAIL_FIELDS (inquiryOptions.ts)
ALTER TABLE business_inquiries ADD COLUMN confirm_status TEXT;  -- accusé de réception au visiteur : sent | failed

CREATE INDEX IF NOT EXISTS idx_business_inquiries_intent ON business_inquiries (intent);

ALTER TABLE applications ADD COLUMN ambition TEXT;                    -- projet ou ambition du talent
ALTER TABLE applications ADD COLUMN seeking TEXT;                     -- JSON : codes SEEKING
ALTER TABLE applications ADD COLUMN offering TEXT;                    -- JSON : codes OFFERING
ALTER TABLE applications ADD COLUMN offering_details TEXT;            -- précision libre sur ce qu'il peut offrir
ALTER TABLE applications ADD COLUMN consent_publication TEXT;         -- date ISO de l'accord de principe, NULL sinon ; ne publie rien
ALTER TABLE applications ADD COLUMN consent_introduction TEXT;        -- date ISO de l'accord de mise en relation, NULL sinon
