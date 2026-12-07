export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: '13';
  };
  public: {
    Tables: {
      app_settings: {
        Row: {
          is_public: boolean;
          key: string;
          updated_at: string;
          value: Json;
        };
        Insert: {
          is_public?: boolean;
          key: string;
          updated_at?: string;
          value: Json;
        };
        Update: {
          is_public?: boolean;
          key?: string;
          updated_at?: string;
          value?: Json;
        };
        Relationships: [];
      };
      assessment_questions: {
        Row: {
          assessment_id: string;
          marks: number;
          position: number;
          question_id: string;
        };
        Insert: {
          assessment_id: string;
          marks: number;
          position?: number;
          question_id: string;
        };
        Update: {
          assessment_id?: string;
          marks?: number;
          position?: number;
          question_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'assessment_questions_assessment_id_fkey';
            columns: ['assessment_id'];
            isOneToOne: false;
            referencedRelation: 'assessments';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'assessment_questions_question_id_fkey';
            columns: ['question_id'];
            isOneToOne: false;
            referencedRelation: 'questions';
            referencedColumns: ['id'];
          },
        ];
      };
      assessments: {
        Row: {
          created_at: string;
          id: string;
          kind: Database['public']['Enums']['assessment_kind'];
          lesson_id: string | null;
          max_attempts: number | null;
          published: boolean;
          section_id: string | null;
          time_limit_s: number | null;
          title: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          kind: Database['public']['Enums']['assessment_kind'];
          lesson_id?: string | null;
          max_attempts?: number | null;
          published?: boolean;
          section_id?: string | null;
          time_limit_s?: number | null;
          title: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          kind?: Database['public']['Enums']['assessment_kind'];
          lesson_id?: string | null;
          max_attempts?: number | null;
          published?: boolean;
          section_id?: string | null;
          time_limit_s?: number | null;
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'assessments_lesson_id_fkey';
            columns: ['lesson_id'];
            isOneToOne: false;
            referencedRelation: 'lessons';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'assessments_section_id_fkey';
            columns: ['section_id'];
            isOneToOne: false;
            referencedRelation: 'sections';
            referencedColumns: ['id'];
          },
        ];
      };
      attachments: {
        Row: {
          class_id: string | null;
          content_type: string | null;
          created_at: string;
          created_by: string | null;
          file_name: string | null;
          id: string;
          kid_id: string | null;
          kind: Database['public']['Enums']['attachment_kind'];
          lesson_id: string;
          note: string;
          size_bytes: number | null;
          storage_path: string | null;
          url: string | null;
        };
        Insert: {
          class_id?: string | null;
          content_type?: string | null;
          created_at?: string;
          created_by?: string | null;
          file_name?: string | null;
          id?: string;
          kid_id?: string | null;
          kind: Database['public']['Enums']['attachment_kind'];
          lesson_id: string;
          note?: string;
          size_bytes?: number | null;
          storage_path?: string | null;
          url?: string | null;
        };
        Update: {
          class_id?: string | null;
          content_type?: string | null;
          created_at?: string;
          created_by?: string | null;
          file_name?: string | null;
          id?: string;
          kid_id?: string | null;
          kind?: Database['public']['Enums']['attachment_kind'];
          lesson_id?: string;
          note?: string;
          size_bytes?: number | null;
          storage_path?: string | null;
          url?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'attachments_class_id_fkey';
            columns: ['class_id'];
            isOneToOne: false;
            referencedRelation: 'classes';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'attachments_created_by_fkey';
            columns: ['created_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'attachments_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'attachments_lesson_id_fkey';
            columns: ['lesson_id'];
            isOneToOne: false;
            referencedRelation: 'lessons';
            referencedColumns: ['id'];
          },
        ];
      };
      attempt_answers: {
        Row: {
          answer: Json;
          answered_at: string;
          attempt_id: string;
          feedback: string | null;
          is_correct: boolean | null;
          marks_awarded: number | null;
          question_id: string;
        };
        Insert: {
          answer: Json;
          answered_at?: string;
          attempt_id: string;
          feedback?: string | null;
          is_correct?: boolean | null;
          marks_awarded?: number | null;
          question_id: string;
        };
        Update: {
          answer?: Json;
          answered_at?: string;
          attempt_id?: string;
          feedback?: string | null;
          is_correct?: boolean | null;
          marks_awarded?: number | null;
          question_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'attempt_answers_attempt_id_fkey';
            columns: ['attempt_id'];
            isOneToOne: false;
            referencedRelation: 'attempts';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'attempt_answers_question_id_fkey';
            columns: ['question_id'];
            isOneToOne: false;
            referencedRelation: 'questions';
            referencedColumns: ['id'];
          },
        ];
      };
      attempts: {
        Row: {
          assessment_id: string;
          deadline_at: string | null;
          id: string;
          kid_id: string;
          max_score: number | null;
          score: number | null;
          started_at: string;
          status: Database['public']['Enums']['attempt_status'];
          submitted_at: string | null;
        };
        Insert: {
          assessment_id: string;
          deadline_at?: string | null;
          id?: string;
          kid_id: string;
          max_score?: number | null;
          score?: number | null;
          started_at?: string;
          status?: Database['public']['Enums']['attempt_status'];
          submitted_at?: string | null;
        };
        Update: {
          assessment_id?: string;
          deadline_at?: string | null;
          id?: string;
          kid_id?: string;
          max_score?: number | null;
          score?: number | null;
          started_at?: string;
          status?: Database['public']['Enums']['attempt_status'];
          submitted_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'attempts_assessment_id_fkey';
            columns: ['assessment_id'];
            isOneToOne: false;
            referencedRelation: 'assessments';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'attempts_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      audit_log: {
        Row: {
          action: string;
          actor_id: string | null;
          created_at: string;
          data: Json;
          entity: string;
          entity_id: string | null;
          id: string;
        };
        Insert: {
          action: string;
          actor_id?: string | null;
          created_at?: string;
          data?: Json;
          entity: string;
          entity_id?: string | null;
          id?: string;
        };
        Update: {
          action?: string;
          actor_id?: string | null;
          created_at?: string;
          data?: Json;
          entity?: string;
          entity_id?: string | null;
          id?: string;
        };
        Relationships: [];
      };
      class_members: {
        Row: {
          class_id: string;
          created_at: string;
          kid_id: string;
        };
        Insert: {
          class_id: string;
          created_at?: string;
          kid_id: string;
        };
        Update: {
          class_id?: string;
          created_at?: string;
          kid_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'class_members_class_id_fkey';
            columns: ['class_id'];
            isOneToOne: false;
            referencedRelation: 'classes';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'class_members_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      classes: {
        Row: {
          created_at: string;
          id: string;
          name: string;
          subject_id: string;
          teacher_id: string | null;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          name: string;
          subject_id: string;
          teacher_id?: string | null;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          name?: string;
          subject_id?: string;
          teacher_id?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'classes_subject_id_fkey';
            columns: ['subject_id'];
            isOneToOne: false;
            referencedRelation: 'subjects';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'classes_teacher_id_fkey';
            columns: ['teacher_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      consents: {
        Row: {
          accepted_at: string;
          id: string;
          kid_id: string | null;
          parent_id: string;
          text_version: string;
        };
        Insert: {
          accepted_at?: string;
          id?: string;
          kid_id?: string | null;
          parent_id?: string;
          text_version: string;
        };
        Update: {
          accepted_at?: string;
          id?: string;
          kid_id?: string | null;
          parent_id?: string;
          text_version?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'consents_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'consents_parent_id_fkey';
            columns: ['parent_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      device_codes: {
        Row: {
          attempts: number;
          channel: string;
          code_hash: string | null;
          created_at: string;
          created_by: string;
          expires_at: string;
          id: string;
          kid_id: string;
          used_at: string | null;
        };
        Insert: {
          attempts?: number;
          channel?: string;
          code_hash?: string | null;
          created_at?: string;
          created_by: string;
          expires_at?: string;
          id?: string;
          kid_id: string;
          used_at?: string | null;
        };
        Update: {
          attempts?: number;
          channel?: string;
          code_hash?: string | null;
          created_at?: string;
          created_by?: string;
          expires_at?: string;
          id?: string;
          kid_id?: string;
          used_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'device_codes_created_by_fkey';
            columns: ['created_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'device_codes_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      entitlements: {
        Row: {
          created_at: string;
          ends_at: string | null;
          id: string;
          source: string;
          starts_at: string;
          subject_id: string | null;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          ends_at?: string | null;
          id?: string;
          source?: string;
          starts_at?: string;
          subject_id?: string | null;
          user_id: string;
        };
        Update: {
          created_at?: string;
          ends_at?: string | null;
          id?: string;
          source?: string;
          starts_at?: string;
          subject_id?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'entitlements_subject_id_fkey';
            columns: ['subject_id'];
            isOneToOne: false;
            referencedRelation: 'subjects';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'entitlements_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      kid_sessions: {
        Row: {
          device_id: string;
          kid_id: string;
          session_id: string;
          started_at: string;
        };
        Insert: {
          device_id: string;
          kid_id: string;
          session_id: string;
          started_at?: string;
        };
        Update: {
          device_id?: string;
          kid_id?: string;
          session_id?: string;
          started_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'kid_sessions_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: true;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      lesson_progress: {
        Row: {
          completed_at: string | null;
          kid_id: string;
          last_position_s: number;
          lesson_id: string;
          updated_at: string;
          watched_pct: number;
          watched_s: number;
        };
        Insert: {
          completed_at?: string | null;
          kid_id: string;
          last_position_s?: number;
          lesson_id: string;
          updated_at?: string;
          watched_pct?: number;
          watched_s?: number;
        };
        Update: {
          completed_at?: string | null;
          kid_id?: string;
          last_position_s?: number;
          lesson_id?: string;
          updated_at?: string;
          watched_pct?: number;
          watched_s?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'lesson_progress_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'lesson_progress_lesson_id_fkey';
            columns: ['lesson_id'];
            isOneToOne: false;
            referencedRelation: 'lessons';
            referencedColumns: ['id'];
          },
        ];
      };
      lesson_videos: {
        Row: {
          created_at: string;
          duration_s: number | null;
          error_message: string | null;
          lesson_id: string;
          mux_asset_id: string | null;
          mux_playback_id: string | null;
          mux_upload_id: string | null;
          next_asset_id: string | null;
          next_error_message: string | null;
          next_status: Database['public']['Enums']['video_status'] | null;
          next_upload_id: string | null;
          status: Database['public']['Enums']['video_status'];
          text_tracks: Json;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          duration_s?: number | null;
          error_message?: string | null;
          lesson_id: string;
          mux_asset_id?: string | null;
          mux_playback_id?: string | null;
          mux_upload_id?: string | null;
          next_asset_id?: string | null;
          next_error_message?: string | null;
          next_status?: Database['public']['Enums']['video_status'] | null;
          next_upload_id?: string | null;
          status?: Database['public']['Enums']['video_status'];
          text_tracks?: Json;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          duration_s?: number | null;
          error_message?: string | null;
          lesson_id?: string;
          mux_asset_id?: string | null;
          mux_playback_id?: string | null;
          mux_upload_id?: string | null;
          next_asset_id?: string | null;
          next_error_message?: string | null;
          next_status?: Database['public']['Enums']['video_status'] | null;
          next_upload_id?: string | null;
          status?: Database['public']['Enums']['video_status'];
          text_tracks?: Json;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'lesson_videos_lesson_id_fkey';
            columns: ['lesson_id'];
            isOneToOne: true;
            referencedRelation: 'lessons';
            referencedColumns: ['id'];
          },
        ];
      };
      lessons: {
        Row: {
          created_at: string;
          id: string;
          notes_md: string;
          position: number;
          published_at: string | null;
          section_id: string;
          status: Database['public']['Enums']['lesson_status'];
          summary: string;
          title: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          notes_md?: string;
          position?: number;
          published_at?: string | null;
          section_id: string;
          status?: Database['public']['Enums']['lesson_status'];
          summary?: string;
          title: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          notes_md?: string;
          position?: number;
          published_at?: string | null;
          section_id?: string;
          status?: Database['public']['Enums']['lesson_status'];
          summary?: string;
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'lessons_section_id_fkey';
            columns: ['section_id'];
            isOneToOne: false;
            referencedRelation: 'sections';
            referencedColumns: ['id'];
          },
        ];
      };
      notification_events: {
        Row: {
          claimed_at: string | null;
          created_at: string;
          entity_id: string;
          id: string;
          kind: string;
          last_error: string | null;
          processed_at: string | null;
          tries: number;
        };
        Insert: {
          claimed_at?: string | null;
          created_at?: string;
          entity_id: string;
          id?: string;
          kind: string;
          last_error?: string | null;
          processed_at?: string | null;
          tries?: number;
        };
        Update: {
          claimed_at?: string | null;
          created_at?: string;
          entity_id?: string;
          id?: string;
          kind?: string;
          last_error?: string | null;
          processed_at?: string | null;
          tries?: number;
        };
        Relationships: [];
      };
      notification_prefs: {
        Row: {
          push: boolean;
          updated_at: string;
          user_id: string;
          weekly_email: boolean;
        };
        Insert: {
          push?: boolean;
          updated_at?: string;
          user_id?: string;
          weekly_email?: boolean;
        };
        Update: {
          push?: boolean;
          updated_at?: string;
          user_id?: string;
          weekly_email?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: 'notification_prefs_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: true;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      notifications: {
        Row: {
          body: string;
          created_at: string;
          data: Json;
          dedupe_key: string | null;
          id: string;
          kind: string;
          read_at: string | null;
          title: string;
          user_id: string;
        };
        Insert: {
          body?: string;
          created_at?: string;
          data?: Json;
          dedupe_key?: string | null;
          id?: string;
          kind: string;
          read_at?: string | null;
          title: string;
          user_id: string;
        };
        Update: {
          body?: string;
          created_at?: string;
          data?: Json;
          dedupe_key?: string | null;
          id?: string;
          kind?: string;
          read_at?: string | null;
          title?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'notifications_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      plans: {
        Row: {
          active: boolean;
          billing_interval: string;
          code: string;
          created_at: string;
          currency: string;
          id: string;
          price_cents: number;
          title: string;
        };
        Insert: {
          active?: boolean;
          billing_interval?: string;
          code: string;
          created_at?: string;
          currency?: string;
          id?: string;
          price_cents?: number;
          title: string;
        };
        Update: {
          active?: boolean;
          billing_interval?: string;
          code?: string;
          created_at?: string;
          currency?: string;
          id?: string;
          price_cents?: number;
          title?: string;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          created_at: string;
          deactivated_at: string | null;
          display_name: string | null;
          id: string;
          parent_id: string | null;
          role: Database['public']['Enums']['app_role'];
          updated_at: string;
          username: string | null;
        };
        Insert: {
          created_at?: string;
          deactivated_at?: string | null;
          display_name?: string | null;
          id: string;
          parent_id?: string | null;
          role?: Database['public']['Enums']['app_role'];
          updated_at?: string;
          username?: string | null;
        };
        Update: {
          created_at?: string;
          deactivated_at?: string | null;
          display_name?: string | null;
          id?: string;
          parent_id?: string | null;
          role?: Database['public']['Enums']['app_role'];
          updated_at?: string;
          username?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'profiles_parent_id_fkey';
            columns: ['parent_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      push_tickets: {
        Row: {
          created_at: string;
          ticket_id: string;
          token: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          ticket_id: string;
          token: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          ticket_id?: string;
          token?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'push_tickets_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      push_tokens: {
        Row: {
          platform: Database['public']['Enums']['push_platform'];
          token: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          platform: Database['public']['Enums']['push_platform'];
          token: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          platform?: Database['public']['Enums']['push_platform'];
          token?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'push_tokens_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      question_keys: {
        Row: {
          answer_key: Json;
          question_id: string;
          solution_md: string;
          updated_at: string;
        };
        Insert: {
          answer_key: Json;
          question_id: string;
          solution_md?: string;
          updated_at?: string;
        };
        Update: {
          answer_key?: Json;
          question_id?: string;
          solution_md?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'question_keys_question_id_fkey';
            columns: ['question_id'];
            isOneToOne: true;
            referencedRelation: 'questions';
            referencedColumns: ['id'];
          },
        ];
      };
      questions: {
        Row: {
          calculator: boolean;
          created_at: string;
          created_by: string | null;
          id: string;
          image_path: string | null;
          marks: number;
          options: Json | null;
          stem_md: string;
          tags: string[];
          type: Database['public']['Enums']['question_type'];
          updated_at: string;
        };
        Insert: {
          calculator?: boolean;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          image_path?: string | null;
          marks?: number;
          options?: Json | null;
          stem_md: string;
          tags?: string[];
          type: Database['public']['Enums']['question_type'];
          updated_at?: string;
        };
        Update: {
          calculator?: boolean;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          image_path?: string | null;
          marks?: number;
          options?: Json | null;
          stem_md?: string;
          tags?: string[];
          type?: Database['public']['Enums']['question_type'];
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'questions_created_by_fkey';
            columns: ['created_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      rate_limits: {
        Row: {
          count: number;
          key: string;
          window_start: string;
        };
        Insert: {
          count?: number;
          key: string;
          window_start: string;
        };
        Update: {
          count?: number;
          key?: string;
          window_start?: string;
        };
        Relationships: [];
      };
      sections: {
        Row: {
          created_at: string;
          id: string;
          position: number;
          published: boolean;
          subject_id: string;
          title: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          position?: number;
          published?: boolean;
          subject_id: string;
          title: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          position?: number;
          published?: boolean;
          subject_id?: string;
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'sections_subject_id_fkey';
            columns: ['subject_id'];
            isOneToOne: false;
            referencedRelation: 'subjects';
            referencedColumns: ['id'];
          },
        ];
      };
      subjects: {
        Row: {
          created_at: string;
          id: string;
          position: number;
          published: boolean;
          slug: string;
          title: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          position?: number;
          published?: boolean;
          slug: string;
          title: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          position?: number;
          published?: boolean;
          slug?: string;
          title?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      subscriptions: {
        Row: {
          created_at: string;
          current_period_end: string | null;
          id: string;
          parent_id: string;
          plan_id: string;
          provider: string | null;
          provider_ref: string | null;
          status: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          current_period_end?: string | null;
          id?: string;
          parent_id: string;
          plan_id: string;
          provider?: string | null;
          provider_ref?: string | null;
          status?: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          current_period_end?: string | null;
          id?: string;
          parent_id?: string;
          plan_id?: string;
          provider?: string | null;
          provider_ref?: string | null;
          status?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'subscriptions_parent_id_fkey';
            columns: ['parent_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'subscriptions_plan_id_fkey';
            columns: ['plan_id'];
            isOneToOne: false;
            referencedRelation: 'plans';
            referencedColumns: ['id'];
          },
        ];
      };
      weekly_reports: {
        Row: {
          kids: number;
          parent_id: string;
          sent_at: string;
          week_ending: string;
        };
        Insert: {
          kids?: number;
          parent_id: string;
          sent_at?: string;
          week_ending: string;
        };
        Update: {
          kids?: number;
          parent_id?: string;
          sent_at?: string;
          week_ending?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'weekly_reports_parent_id_fkey';
            columns: ['parent_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
    };
    Views: {
      v_attempt_history: {
        Row: {
          assessment_id: string | null;
          assessment_title: string | null;
          attempt_id: string | null;
          attempt_number: number | null;
          counts_for_grade: boolean | null;
          deadline_at: string | null;
          kid_id: string | null;
          kind: Database['public']['Enums']['assessment_kind'] | null;
          lesson_id: string | null;
          lesson_title: string | null;
          max_attempts: number | null;
          max_score: number | null;
          percent: number | null;
          score: number | null;
          section_id: string | null;
          started_at: string | null;
          status: Database['public']['Enums']['attempt_status'] | null;
          subject_id: string | null;
          submitted_at: string | null;
        };
        Relationships: [];
      };
      v_lesson_grades: {
        Row: {
          best_exam_pct: number | null;
          best_quiz_pct: number | null;
          completed_at: string | null;
          kid_id: string | null;
          lesson_id: string | null;
        };
        Relationships: [];
      };
      v_lesson_progress: {
        Row: {
          best_exam_pct: number | null;
          best_quiz_pct: number | null;
          completed_at: string | null;
          exam_attempts_used: number | null;
          exam_max_attempts: number | null;
          kid_id: string | null;
          last_activity_at: string | null;
          last_position_s: number | null;
          lesson_id: string | null;
          lesson_position: number | null;
          lesson_title: string | null;
          quiz_attempts_submitted: number | null;
          section_id: string | null;
          section_position: number | null;
          status: string | null;
          subject_id: string | null;
          subject_position: number | null;
          watched_pct: number | null;
        };
        Relationships: [];
      };
      v_section_progress: {
        Row: {
          avg_best_exam_pct: number | null;
          completed_pct: number | null;
          kid_id: string | null;
          last_activity_at: string | null;
          lessons_completed: number | null;
          lessons_total: number | null;
          section_id: string | null;
          section_position: number | null;
          section_title: string | null;
          subject_id: string | null;
        };
        Relationships: [];
      };
      v_subject_progress: {
        Row: {
          avg_best_exam_pct: number | null;
          completed_pct: number | null;
          kid_id: string | null;
          last_activity_at: string | null;
          lessons_completed: number | null;
          lessons_total: number | null;
          subject_id: string | null;
          subject_position: number | null;
          subject_slug: string | null;
          subject_title: string | null;
        };
        Relationships: [];
      };
    };
    Functions: {
      admin_find_kids: {
        Args: {
          p_query: string;
        };
        Returns: {
          display_name: string;
          kid_id: string;
          parent_name: string;
          username: string;
        }[];
      };
      admin_people: {
        Args: {
          p_id?: string;
          p_limit?: number;
          p_offset?: number;
          p_parent?: string;
          p_role?: Database['public']['Enums']['app_role'];
          p_search?: string;
        };
        Returns: {
          created_at: string;
          deactivated_at: string | null;
          display_name: string | null;
          email: string | null;
          id: string;
          invite_pending: boolean;
          kid_count: number;
          last_sign_in_at: string | null;
          parent_id: string | null;
          parent_name: string | null;
          role: Database['public']['Enums']['app_role'];
          second_steps: string[];
          total_count: number;
          username: string | null;
        }[];
      };
      admin_section_usage: {
        Args: never;
        Returns: {
          avg_exam_pct: number | null;
          kids_started: number;
          lessons_completed: number;
          lessons_live: number;
          section_id: string;
          section_title: string;
          subject_id: string;
          subject_title: string;
        }[];
      };
      admin_set_deactivated: {
        Args: {
          p_deactivated: boolean;
          p_user: string;
        };
        Returns: string | null;
      };
      admin_usage_summary: {
        Args: never;
        Returns: {
          active_30d: number;
          active_7d: number;
          avg_exam_pct: number | null;
          kids_total: number;
          lessons_completed: number;
          lessons_completed_30d: number;
        }[];
      };
      assert_can_see_kid: {
        Args: {
          p_kid: string;
        };
        Returns: undefined;
      };
      assert_strong_user: {
        Args: never;
        Returns: string;
      };
      attachment_may_add: {
        Args: {
          p_class: string;
          p_kid: string;
          p_lesson: string;
          p_user: string;
        };
        Returns: boolean;
      };
      attachment_may_read: {
        Args: {
          p_class: string;
          p_created_by: string;
          p_kid: string;
          p_lesson: string;
          p_user: string;
        };
        Returns: boolean;
      };
      attachment_may_remove: {
        Args: {
          p_created_by: string;
          p_user: string;
        };
        Returns: boolean;
      };
      can_access_lesson: {
        Args: {
          lesson: string;
          user: string;
        };
        Returns: boolean;
      };
      can_add_attachment: {
        Args: {
          p_class: string;
          p_kid: string;
          p_lesson: string;
        };
        Returns: boolean;
      };
      can_read_attachment: {
        Args: {
          p_class: string;
          p_created_by: string;
          p_kid: string;
          p_lesson: string;
        };
        Returns: boolean;
      };
      can_remove_attachment: {
        Args: {
          p_created_by: string;
        };
        Returns: boolean;
      };
      can_see_attempt: {
        Args: {
          attempt: string;
        };
        Returns: boolean;
      };
      can_see_kid: {
        Args: {
          kid: string;
        };
        Returns: boolean;
      };
      check_rate_limit: {
        Args: {
          key: string;
          max: number;
          window_s: number;
        };
        Returns: boolean;
      };
      claim_notification_events: {
        Args: {
          p_limit?: number;
        };
        Returns: Database['public']['Tables']['notification_events']['Row'][];
      };
      class_lesson_progress: {
        Args: {
          p_class: string;
        };
        Returns: Database['public']['Views']['v_lesson_progress']['Row'][];
      };
      current_app_role: {
        Args: never;
        Returns: Database['public']['Enums']['app_role'];
      };
      dispatch_notifications_if_due: {
        Args: never;
        Returns: number;
      };
      import_lesson_pack: {
        Args: {
          p_pack: Json;
          p_section_id: string;
        };
        Returns: string;
      };
      in_class: {
        Args: {
          class: string;
        };
        Returns: boolean;
      };
      invoke_scheduled_function: {
        Args: {
          p_body?: Json;
          p_name: string;
        };
        Returns: number;
      };
      is_admin: {
        Args: never;
        Returns: boolean;
      };
      is_editor: {
        Args: never;
        Returns: boolean;
      };
      is_parent_of: {
        Args: {
          kid: string;
        };
        Returns: boolean;
      };
      kid_attempt_history: {
        Args: {
          p_before?: string;
          p_kid: string;
          p_lesson?: string;
          p_limit?: number;
        };
        Returns: Database['public']['Views']['v_attempt_history']['Row'][];
      };
      kid_lesson_progress: {
        Args: {
          p_kid: string;
          p_subject?: string;
        };
        Returns: Database['public']['Views']['v_lesson_progress']['Row'][];
      };
      kid_section_progress: {
        Args: {
          p_kid: string;
          p_subject?: string;
        };
        Returns: Database['public']['Views']['v_section_progress']['Row'][];
      };
      kid_subject_progress: {
        Args: {
          p_kid: string;
        };
        Returns: Database['public']['Views']['v_subject_progress']['Row'][];
      };
      kids_progress_summary: {
        Args: {
          p_class?: string;
          p_subject?: string;
        };
        Returns: {
          avg_best_exam_pct: number;
          completed_pct: number;
          display_name: string;
          kid_id: string;
          last_activity_at: string;
          lessons_completed: number;
          lessons_total: number;
          username: string;
        }[];
      };
      lesson_is_live: {
        Args: {
          lesson: string;
        };
        Returns: boolean;
      };
      mark_notifications_read: {
        Args: {
          p_ids?: string[];
        };
        Returns: number;
      };
      my_notification_prefs: {
        Args: never;
        Returns: {
          push: boolean;
          weekly_email: boolean;
        }[];
      };
      my_notifications: {
        Args: {
          p_before?: string;
          p_limit?: number;
        };
        Returns: {
          body: string;
          created_at: string;
          data: Json;
          id: string;
          kind: string;
          read_at: string;
          title: string;
        }[];
      };
      notification_audience: {
        Args: {
          p_entity: string;
          p_kind: string;
        };
        Returns: {
          kid_first_name: string;
          kid_id: string;
          recipient: string;
          user_id: string;
        }[];
      };
      raise_notification_event: {
        Args: {
          p_entity: string;
          p_kind: string;
        };
        Returns: undefined;
      };
      record_lesson_progress: {
        Args: {
          p_completed_at?: string;
          p_kid: string;
          p_lesson: string;
          p_position_s?: number;
          p_watched_pct?: number;
          p_watched_s?: number;
        };
        Returns: Database['public']['Tables']['lesson_progress']['Row'];
      };
      register_push_token: {
        Args: {
          p_platform: Database['public']['Enums']['push_platform'];
          p_token: string;
        };
        Returns: undefined;
      };
      revoke_sessions: {
        Args: {
          p_keep?: string;
          p_user: string;
        };
        Returns: number;
      };
      save_assessment: {
        Args: {
          p_assessment: Json;
          p_id?: string;
          p_questions: Json;
        };
        Returns: string;
      };
      save_question: {
        Args: {
          p_answer_key: Json;
          p_id?: string;
          p_question: Json;
          p_solution_md: string;
        };
        Returns: string;
      };
      score_attempt: {
        Args: {
          p_at?: string;
          p_attempt: string;
          p_close?: Database['public']['Enums']['attempt_status'];
        };
        Returns: Database['public']['Tables']['attempts']['Row'];
      };
      set_notification_prefs: {
        Args: {
          p_push?: boolean;
          p_weekly_email?: boolean;
        };
        Returns: {
          push: boolean;
          weekly_email: boolean;
        }[];
      };
      strong_session: {
        Args: never;
        Returns: boolean;
      };
      teaches_class: {
        Args: {
          class: string;
        };
        Returns: boolean;
      };
      teaches_kid: {
        Args: {
          kid: string;
        };
        Returns: boolean;
      };
      unread_notification_count: {
        Args: never;
        Returns: number;
      };
      unregister_push_token: {
        Args: {
          p_token: string;
        };
        Returns: boolean;
      };
      weekly_report_candidates: {
        Args: {
          p_limit?: number;
          p_week: string;
        };
        Returns: {
          parent_id: string;
        }[];
      };
    };
    Enums: {
      app_role: 'parent' | 'kid' | 'teacher' | 'editor' | 'admin';
      assessment_kind: 'quiz' | 'exam';
      attachment_kind: 'file' | 'link';
      attempt_status: 'in_progress' | 'submitted' | 'expired';
      lesson_status: 'draft' | 'published';
      push_platform: 'ios' | 'android';
      question_type: 'mcq' | 'numeric' | 'exact';
      video_status: 'uploading' | 'ready' | 'errored';
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, 'public'>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    ? (DefaultSchema['Tables'] & DefaultSchema['Views'])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema['Enums'] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums']
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums'][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums']
    ? DefaultSchema['Enums'][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema['CompositeTypes'] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes']
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes'][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema['CompositeTypes']
    ? DefaultSchema['CompositeTypes'][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      app_role: ['parent', 'kid', 'teacher', 'editor', 'admin'],
      assessment_kind: ['quiz', 'exam'],
      attachment_kind: ['file', 'link'],
      attempt_status: ['in_progress', 'submitted', 'expired'],
      lesson_status: ['draft', 'published'],
      push_platform: ['ios', 'android'],
      question_type: ['mcq', 'numeric', 'exact'],
      video_status: ['uploading', 'ready', 'errored'],
    },
  },
} as const;
