-- Habilita Row Level Security e define policies para chats e messages

-- Chats
ALTER TABLE chats ENABLE ROW LEVEL SECURITY;

-- Permite SELECT/INSERT/UPDATE/DELETE para chats pessoais do próprio usuário
CREATE POLICY "personal_chat_owner" ON chats
  FOR ALL
  USING (owner_id = auth.uid())
  WITH CHECK (owner_id = auth.uid());

-- Permite SELECT para chats de equipe apenas para membros da equipe
CREATE POLICY "team_chat_membership_select" ON chats
  FOR SELECT
  USING (
    scope = 'team'
    AND team_id IN (
      SELECT team_id FROM team_memberships WHERE user_id = auth.uid()
    )
  );

-- Permite INSERT em chats de equipe apenas para quem criar (owner_id deve ser auth.uid())
CREATE POLICY "team_chat_membership_insert" ON chats
  FOR INSERT
  WITH CHECK (
    scope = 'team'
    AND owner_id = auth.uid()
    AND (
      team_id IN (
        SELECT team_id FROM team_memberships WHERE user_id = auth.uid()
      )
    )
  );

-- Permite DELETE em chats de equipe para administradores
CREATE POLICY "team_chat_admins_delete" ON chats
  FOR DELETE
  USING (
    scope = 'team' AND
    team_id IN (
      SELECT team_id FROM team_memberships 
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

-- Mensagens
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- Permite SELECT/INSERT em messages apenas se o usuário tiver acesso ao chat correspondente
CREATE POLICY "message_access" ON messages
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM chats
      WHERE chats.id = messages.chat_id
        AND (
          owner_id = auth.uid()
          OR (
            scope = 'team'
            AND team_id IN (
              SELECT team_id FROM team_memberships WHERE user_id = auth.uid()
            )
          )
        )
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM chats
      WHERE chats.id = messages.chat_id
        AND (
          owner_id = auth.uid()
          OR (
            scope = 'team'
            AND team_id IN (
              SELECT team_id FROM team_memberships WHERE user_id = auth.uid()
            )
          )
        )
    )
  );
