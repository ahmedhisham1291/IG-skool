export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      app_settings: {
        Row: {
          is_public: boolean;
          key: string;
          updated_at: string;
          value: NonNullable<Json>;
        };
        ComputedFields: never;
        Insert: {
          is_public?: boolean;
          key: string;
          updated_at?: string;
          value: NonNullable<Json>;
        };
        Update: {
          is_public?: boolean;
          key?: string;
          updated_at?: string;
          value?: NonNullable<Json>;
        };
        Relationships: [];
      };
      assessment_questions: {
        Row: {
          assessment_id: string;
          marks: number;
          position: number;
          question_id: string;
          slot: number | null;
        };
        ComputedFields: never;
        Insert: {
          assessment_id: string;
          marks: number;
          position?: number;
          question_id: string;
          slot?: number | null;
        };
        Update: {
          assessment_id?: string;
          marks?: number;
          position?: number;
          question_id?: string;
          slot?: number | null;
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
            foreignKeyName: 'assessment_questions_assessment_id_fkey';
            columns: ['assessment_id'];
            isOneToOne: false;
            referencedRelation: 'v_unit_test_progress';
            referencedColumns: ['assessment_id'];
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
          withdrawn_on: string | null;
          withdrawn_reason: string | null;
        };
        ComputedFields: never;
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
          withdrawn_on?: string | null;
          withdrawn_reason?: string | null;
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
          withdrawn_on?: string | null;
          withdrawn_reason?: string | null;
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
            foreignKeyName: 'assessments_lesson_id_fkey';
            columns: ['lesson_id'];
            isOneToOne: false;
            referencedRelation: 'v_completable_lessons';
            referencedColumns: ['lesson_id'];
          },
          {
            foreignKeyName: 'assessments_lesson_id_fkey';
            columns: ['lesson_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['lesson_id'];
          },
          {
            foreignKeyName: 'assessments_lesson_id_fkey';
            columns: ['lesson_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_state';
            referencedColumns: ['lesson_id'];
          },
          {
            foreignKeyName: 'assessments_section_id_fkey';
            columns: ['section_id'];
            isOneToOne: false;
            referencedRelation: 'sections';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'assessments_section_id_fkey';
            columns: ['section_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['section_id'];
          },
          {
            foreignKeyName: 'assessments_section_id_fkey';
            columns: ['section_id'];
            isOneToOne: false;
            referencedRelation: 'v_section_progress';
            referencedColumns: ['section_id'];
          },
          {
            foreignKeyName: 'assessments_section_id_fkey';
            columns: ['section_id'];
            isOneToOne: false;
            referencedRelation: 'v_unit_test_progress';
            referencedColumns: ['section_id'];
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
        ComputedFields: never;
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
            foreignKeyName: 'attachments_created_by_fkey';
            columns: ['created_by'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'attachments_created_by_fkey';
            columns: ['created_by'];
            isOneToOne: false;
            referencedRelation: 'v_section_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'attachments_created_by_fkey';
            columns: ['created_by'];
            isOneToOne: false;
            referencedRelation: 'v_subject_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'attachments_created_by_fkey';
            columns: ['created_by'];
            isOneToOne: false;
            referencedRelation: 'v_unit_test_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'attachments_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'attachments_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'attachments_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_section_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'attachments_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_subject_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'attachments_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_unit_test_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'attachments_lesson_id_fkey';
            columns: ['lesson_id'];
            isOneToOne: false;
            referencedRelation: 'lessons';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'attachments_lesson_id_fkey';
            columns: ['lesson_id'];
            isOneToOne: false;
            referencedRelation: 'v_completable_lessons';
            referencedColumns: ['lesson_id'];
          },
          {
            foreignKeyName: 'attachments_lesson_id_fkey';
            columns: ['lesson_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['lesson_id'];
          },
          {
            foreignKeyName: 'attachments_lesson_id_fkey';
            columns: ['lesson_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_state';
            referencedColumns: ['lesson_id'];
          },
        ];
      };
      attempt_answers: {
        Row: {
          answer: NonNullable<Json>;
          answered_at: string;
          attempt_id: string;
          feedback: string | null;
          is_correct: boolean | null;
          marks_awarded: number | null;
          question_id: string;
        };
        ComputedFields: never;
        Insert: {
          answer: NonNullable<Json>;
          answered_at?: string;
          attempt_id: string;
          feedback?: string | null;
          is_correct?: boolean | null;
          marks_awarded?: number | null;
          question_id: string;
        };
        Update: {
          answer?: NonNullable<Json>;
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
            foreignKeyName: 'attempt_answers_attempt_id_fkey';
            columns: ['attempt_id'];
            isOneToOne: false;
            referencedRelation: 'v_attempt_history';
            referencedColumns: ['attempt_id'];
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
          question_ids: string[] | null;
          score: number | null;
          started_at: string;
          status: Database['public']['Enums']['attempt_status'];
          submitted_at: string | null;
        };
        ComputedFields: never;
        Insert: {
          assessment_id: string;
          deadline_at?: string | null;
          id?: string;
          kid_id: string;
          max_score?: number | null;
          question_ids?: string[] | null;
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
          question_ids?: string[] | null;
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
            foreignKeyName: 'attempts_assessment_id_fkey';
            columns: ['assessment_id'];
            isOneToOne: false;
            referencedRelation: 'v_unit_test_progress';
            referencedColumns: ['assessment_id'];
          },
          {
            foreignKeyName: 'attempts_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'attempts_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'attempts_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_section_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'attempts_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_subject_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'attempts_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_unit_test_progress';
            referencedColumns: ['kid_id'];
          },
        ];
      };
      audit_log: {
        Row: {
          action: string;
          actor_id: string | null;
          created_at: string;
          data: NonNullable<Json>;
          entity: string;
          entity_id: string | null;
          id: string;
        };
        ComputedFields: never;
        Insert: {
          action: string;
          actor_id?: string | null;
          created_at?: string;
          data?: NonNullable<Json>;
          entity: string;
          entity_id?: string | null;
          id?: string;
        };
        Update: {
          action?: string;
          actor_id?: string | null;
          created_at?: string;
          data?: NonNullable<Json>;
          entity?: string;
          entity_id?: string | null;
          id?: string;
        };
        Relationships: [];
      };
      billing_events: {
        Row: {
          event_id: string;
          kind: string;
          provider: string;
          received_at: string;
        };
        ComputedFields: never;
        Insert: {
          event_id: string;
          kind: string;
          provider: string;
          received_at?: string;
        };
        Update: {
          event_id?: string;
          kind?: string;
          provider?: string;
          received_at?: string;
        };
        Relationships: [];
      };
      billing_intents: {
        Row: {
          amount_cents: number | null;
          created_at: string;
          expires_at: string;
          id: string;
          kind: string;
          parent_id: string;
          plan_id: string;
          provider: string;
          subscription_id: string | null;
          used_at: string | null;
        };
        ComputedFields: never;
        Insert: {
          amount_cents?: number | null;
          created_at?: string;
          expires_at: string;
          id?: string;
          kind?: string;
          parent_id: string;
          plan_id: string;
          provider: string;
          subscription_id?: string | null;
          used_at?: string | null;
        };
        Update: {
          amount_cents?: number | null;
          created_at?: string;
          expires_at?: string;
          id?: string;
          kind?: string;
          parent_id?: string;
          plan_id?: string;
          provider?: string;
          subscription_id?: string | null;
          used_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'billing_intents_parent_id_fkey';
            columns: ['parent_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'billing_intents_parent_id_fkey';
            columns: ['parent_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'billing_intents_parent_id_fkey';
            columns: ['parent_id'];
            isOneToOne: false;
            referencedRelation: 'v_section_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'billing_intents_parent_id_fkey';
            columns: ['parent_id'];
            isOneToOne: false;
            referencedRelation: 'v_subject_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'billing_intents_parent_id_fkey';
            columns: ['parent_id'];
            isOneToOne: false;
            referencedRelation: 'v_unit_test_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'billing_intents_plan_id_fkey';
            columns: ['plan_id'];
            isOneToOne: false;
            referencedRelation: 'plans';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'billing_intents_subscription_id_fkey';
            columns: ['subscription_id'];
            isOneToOne: false;
            referencedRelation: 'subscriptions';
            referencedColumns: ['id'];
          },
        ];
      };
      billing_payments: {
        Row: {
          amount_cents: number;
          created_at: string;
          currency: string;
          id: string;
          kind: string;
          paid_at: string;
          parent_id: string;
          plan_id: string;
          provider: string;
          provider_txn_ref: string;
          refunded_at: string | null;
          subscription_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          amount_cents: number;
          created_at?: string;
          currency: string;
          id?: string;
          kind: string;
          paid_at: string;
          parent_id: string;
          plan_id: string;
          provider: string;
          provider_txn_ref: string;
          refunded_at?: string | null;
          subscription_id?: string | null;
        };
        Update: {
          amount_cents?: number;
          created_at?: string;
          currency?: string;
          id?: string;
          kind?: string;
          paid_at?: string;
          parent_id?: string;
          plan_id?: string;
          provider?: string;
          provider_txn_ref?: string;
          refunded_at?: string | null;
          subscription_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'billing_payments_parent_id_fkey';
            columns: ['parent_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'billing_payments_parent_id_fkey';
            columns: ['parent_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'billing_payments_parent_id_fkey';
            columns: ['parent_id'];
            isOneToOne: false;
            referencedRelation: 'v_section_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'billing_payments_parent_id_fkey';
            columns: ['parent_id'];
            isOneToOne: false;
            referencedRelation: 'v_subject_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'billing_payments_parent_id_fkey';
            columns: ['parent_id'];
            isOneToOne: false;
            referencedRelation: 'v_unit_test_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'billing_payments_plan_id_fkey';
            columns: ['plan_id'];
            isOneToOne: false;
            referencedRelation: 'plans';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'billing_payments_subscription_id_fkey';
            columns: ['subscription_id'];
            isOneToOne: false;
            referencedRelation: 'subscriptions';
            referencedColumns: ['id'];
          },
        ];
      };
      class_members: {
        Row: {
          class_id: string;
          created_at: string;
          kid_id: string;
        };
        ComputedFields: never;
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
          {
            foreignKeyName: 'class_members_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'class_members_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_section_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'class_members_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_subject_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'class_members_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_unit_test_progress';
            referencedColumns: ['kid_id'];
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
        ComputedFields: never;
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
            foreignKeyName: 'classes_subject_id_fkey';
            columns: ['subject_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['subject_id'];
          },
          {
            foreignKeyName: 'classes_subject_id_fkey';
            columns: ['subject_id'];
            isOneToOne: false;
            referencedRelation: 'v_unit_test_progress';
            referencedColumns: ['subject_id'];
          },
          {
            foreignKeyName: 'classes_teacher_id_fkey';
            columns: ['teacher_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'classes_teacher_id_fkey';
            columns: ['teacher_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'classes_teacher_id_fkey';
            columns: ['teacher_id'];
            isOneToOne: false;
            referencedRelation: 'v_section_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'classes_teacher_id_fkey';
            columns: ['teacher_id'];
            isOneToOne: false;
            referencedRelation: 'v_subject_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'classes_teacher_id_fkey';
            columns: ['teacher_id'];
            isOneToOne: false;
            referencedRelation: 'v_unit_test_progress';
            referencedColumns: ['kid_id'];
          },
        ];
      };
      consent_texts: {
        Row: {
          published_at: string;
          text: string;
          text_sha256: string | null;
          version: string;
        };
        ComputedFields: never;
        Insert: {
          published_at?: string;
          text: string;
          text_sha256?: string | null;
          version: string;
        };
        Update: {
          published_at?: string;
          text?: string;
          text_sha256?: string | null;
          version?: string;
        };
        Relationships: [];
      };
      consents: {
        Row: {
          accepted_at: string;
          id: string;
          kid_id: string | null;
          method: string;
          parent_id: string;
          recorded_by: string | null;
          text_sha256: string | null;
          text_version: string;
        };
        ComputedFields: never;
        Insert: {
          accepted_at?: string;
          id?: string;
          kid_id?: string | null;
          method?: string;
          parent_id?: string;
          recorded_by?: string | null;
          text_sha256?: string | null;
          text_version: string;
        };
        Update: {
          accepted_at?: string;
          id?: string;
          kid_id?: string | null;
          method?: string;
          parent_id?: string;
          recorded_by?: string | null;
          text_sha256?: string | null;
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
            foreignKeyName: 'consents_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'consents_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_section_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'consents_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_subject_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'consents_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_unit_test_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'consents_parent_id_fkey';
            columns: ['parent_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'consents_parent_id_fkey';
            columns: ['parent_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'consents_parent_id_fkey';
            columns: ['parent_id'];
            isOneToOne: false;
            referencedRelation: 'v_section_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'consents_parent_id_fkey';
            columns: ['parent_id'];
            isOneToOne: false;
            referencedRelation: 'v_subject_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'consents_parent_id_fkey';
            columns: ['parent_id'];
            isOneToOne: false;
            referencedRelation: 'v_unit_test_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'consents_recorded_by_fkey';
            columns: ['recorded_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'consents_recorded_by_fkey';
            columns: ['recorded_by'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'consents_recorded_by_fkey';
            columns: ['recorded_by'];
            isOneToOne: false;
            referencedRelation: 'v_section_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'consents_recorded_by_fkey';
            columns: ['recorded_by'];
            isOneToOne: false;
            referencedRelation: 'v_subject_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'consents_recorded_by_fkey';
            columns: ['recorded_by'];
            isOneToOne: false;
            referencedRelation: 'v_unit_test_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'consents_text_version_fkey';
            columns: ['text_version'];
            isOneToOne: false;
            referencedRelation: 'consent_texts';
            referencedColumns: ['version'];
          },
        ];
      };
      content_narration_sources: {
        Row: {
          created_at: string;
          edits: NonNullable<Json>;
          lesson_key: string;
          narration_hash: string;
          url: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          edits?: NonNullable<Json>;
          lesson_key: string;
          narration_hash: string;
          url: string;
        };
        Update: {
          created_at?: string;
          edits?: NonNullable<Json>;
          lesson_key?: string;
          narration_hash?: string;
          url?: string;
        };
        Relationships: [];
      };
      content_publish_tokens: {
        Row: {
          created_at: string;
          expires_at: string;
          token_hash: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          expires_at: string;
          token_hash: string;
        };
        Update: {
          created_at?: string;
          expires_at?: string;
          token_hash?: string;
        };
        Relationships: [];
      };
      content_sources: {
        Row: {
          captions_hash: string | null;
          lesson_id: string;
          pack_hash: string | null;
          published_pack_hash: string | null;
          published_video_hash: string | null;
          question_refs: NonNullable<Json>;
          source_key: string;
          updated_at: string;
          video_hash: string | null;
          video_upload_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          captions_hash?: string | null;
          lesson_id: string;
          pack_hash?: string | null;
          published_pack_hash?: string | null;
          published_video_hash?: string | null;
          question_refs?: NonNullable<Json>;
          source_key: string;
          updated_at?: string;
          video_hash?: string | null;
          video_upload_id?: string | null;
        };
        Update: {
          captions_hash?: string | null;
          lesson_id?: string;
          pack_hash?: string | null;
          published_pack_hash?: string | null;
          published_video_hash?: string | null;
          question_refs?: NonNullable<Json>;
          source_key?: string;
          updated_at?: string;
          video_hash?: string | null;
          video_upload_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'content_sources_lesson_id_fkey';
            columns: ['lesson_id'];
            isOneToOne: true;
            referencedRelation: 'lessons';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'content_sources_lesson_id_fkey';
            columns: ['lesson_id'];
            isOneToOne: true;
            referencedRelation: 'v_completable_lessons';
            referencedColumns: ['lesson_id'];
          },
          {
            foreignKeyName: 'content_sources_lesson_id_fkey';
            columns: ['lesson_id'];
            isOneToOne: true;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['lesson_id'];
          },
          {
            foreignKeyName: 'content_sources_lesson_id_fkey';
            columns: ['lesson_id'];
            isOneToOne: true;
            referencedRelation: 'v_lesson_state';
            referencedColumns: ['lesson_id'];
          },
        ];
      };
      content_unit_tests: {
        Row: {
          assessment_id: string;
          published_test_hash: string | null;
          question_refs: NonNullable<Json>;
          test_hash: string | null;
          unit_key: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          assessment_id: string;
          published_test_hash?: string | null;
          question_refs?: NonNullable<Json>;
          test_hash?: string | null;
          unit_key: string;
          updated_at?: string;
        };
        Update: {
          assessment_id?: string;
          published_test_hash?: string | null;
          question_refs?: NonNullable<Json>;
          test_hash?: string | null;
          unit_key?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'content_unit_tests_assessment_id_fkey';
            columns: ['assessment_id'];
            isOneToOne: true;
            referencedRelation: 'assessments';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'content_unit_tests_assessment_id_fkey';
            columns: ['assessment_id'];
            isOneToOne: true;
            referencedRelation: 'v_unit_test_progress';
            referencedColumns: ['assessment_id'];
          },
        ];
      };
      daily_questions: {
        Row: {
          answered_at: string | null;
          attempt_id: string;
          day: string;
          is_correct: boolean | null;
          kid_id: string;
          lesson_id: string;
          marks: number;
          position: number;
          question_id: string;
        };
        ComputedFields: never;
        Insert: {
          answered_at?: string | null;
          attempt_id: string;
          day: string;
          is_correct?: boolean | null;
          kid_id: string;
          lesson_id: string;
          marks: number;
          position: number;
          question_id: string;
        };
        Update: {
          answered_at?: string | null;
          attempt_id?: string;
          day?: string;
          is_correct?: boolean | null;
          kid_id?: string;
          lesson_id?: string;
          marks?: number;
          position?: number;
          question_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'daily_questions_attempt_id_fkey';
            columns: ['attempt_id'];
            isOneToOne: false;
            referencedRelation: 'attempts';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'daily_questions_attempt_id_fkey';
            columns: ['attempt_id'];
            isOneToOne: false;
            referencedRelation: 'v_attempt_history';
            referencedColumns: ['attempt_id'];
          },
          {
            foreignKeyName: 'daily_questions_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'daily_questions_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'daily_questions_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_section_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'daily_questions_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_subject_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'daily_questions_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_unit_test_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'daily_questions_lesson_id_fkey';
            columns: ['lesson_id'];
            isOneToOne: false;
            referencedRelation: 'lessons';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'daily_questions_lesson_id_fkey';
            columns: ['lesson_id'];
            isOneToOne: false;
            referencedRelation: 'v_completable_lessons';
            referencedColumns: ['lesson_id'];
          },
          {
            foreignKeyName: 'daily_questions_lesson_id_fkey';
            columns: ['lesson_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['lesson_id'];
          },
          {
            foreignKeyName: 'daily_questions_lesson_id_fkey';
            columns: ['lesson_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_state';
            referencedColumns: ['lesson_id'];
          },
          {
            foreignKeyName: 'daily_questions_question_id_fkey';
            columns: ['question_id'];
            isOneToOne: false;
            referencedRelation: 'questions';
            referencedColumns: ['id'];
          },
        ];
      };
      device_codes: {
        Row: {
          code_hash: string;
          created_at: string;
          created_by: string;
          expires_at: string;
          id: string;
          kid_id: string;
          used_at: string | null;
        };
        ComputedFields: never;
        Insert: {
          code_hash: string;
          created_at?: string;
          created_by: string;
          expires_at?: string;
          id?: string;
          kid_id: string;
          used_at?: string | null;
        };
        Update: {
          code_hash?: string;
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
            foreignKeyName: 'device_codes_created_by_fkey';
            columns: ['created_by'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'device_codes_created_by_fkey';
            columns: ['created_by'];
            isOneToOne: false;
            referencedRelation: 'v_section_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'device_codes_created_by_fkey';
            columns: ['created_by'];
            isOneToOne: false;
            referencedRelation: 'v_subject_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'device_codes_created_by_fkey';
            columns: ['created_by'];
            isOneToOne: false;
            referencedRelation: 'v_unit_test_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'device_codes_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'device_codes_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'device_codes_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_section_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'device_codes_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_subject_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'device_codes_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_unit_test_progress';
            referencedColumns: ['kid_id'];
          },
        ];
      };
      email_changes: {
        Row: {
          code_hash: string;
          expires_at: string;
          new_email: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          code_hash: string;
          expires_at: string;
          new_email: string;
          user_id: string;
        };
        Update: {
          code_hash?: string;
          expires_at?: string;
          new_email?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'email_changes_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: true;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'email_changes_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: true;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'email_changes_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: true;
            referencedRelation: 'v_section_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'email_changes_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: true;
            referencedRelation: 'v_subject_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'email_changes_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: true;
            referencedRelation: 'v_unit_test_progress';
            referencedColumns: ['kid_id'];
          },
        ];
      };
      email_codes: {
        Row: {
          address_hash: string;
          code_hash: string | null;
          expires_at: string | null;
          last_wrong_at: string | null;
          locked_until: string | null;
          spent_by: string | null;
          spent_hash: string | null;
          updated_at: string;
          wrong_tries: number;
        };
        ComputedFields: never;
        Insert: {
          address_hash: string;
          code_hash?: string | null;
          expires_at?: string | null;
          last_wrong_at?: string | null;
          locked_until?: string | null;
          spent_by?: string | null;
          spent_hash?: string | null;
          updated_at?: string;
          wrong_tries?: number;
        };
        Update: {
          address_hash?: string;
          code_hash?: string | null;
          expires_at?: string | null;
          last_wrong_at?: string | null;
          locked_until?: string | null;
          spent_by?: string | null;
          spent_hash?: string | null;
          updated_at?: string;
          wrong_tries?: number;
        };
        Relationships: [];
      };
      entitlements: {
        Row: {
          created_at: string;
          ends_at: string | null;
          id: string;
          kind: string;
          source: string;
          starts_at: string;
          subject_id: string | null;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          ends_at?: string | null;
          id?: string;
          kind?: string;
          source?: string;
          starts_at?: string;
          subject_id?: string | null;
          user_id: string;
        };
        Update: {
          created_at?: string;
          ends_at?: string | null;
          id?: string;
          kind?: string;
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
            foreignKeyName: 'entitlements_subject_id_fkey';
            columns: ['subject_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['subject_id'];
          },
          {
            foreignKeyName: 'entitlements_subject_id_fkey';
            columns: ['subject_id'];
            isOneToOne: false;
            referencedRelation: 'v_unit_test_progress';
            referencedColumns: ['subject_id'];
          },
          {
            foreignKeyName: 'entitlements_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'entitlements_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'entitlements_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'v_section_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'entitlements_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'v_subject_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'entitlements_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'v_unit_test_progress';
            referencedColumns: ['kid_id'];
          },
        ];
      };
      exam_drafts: {
        Row: {
          answers: NonNullable<Json>;
          attempt_id: string;
          saved_at: string;
        };
        ComputedFields: never;
        Insert: {
          answers: NonNullable<Json>;
          attempt_id: string;
          saved_at: string;
        };
        Update: {
          answers?: NonNullable<Json>;
          attempt_id?: string;
          saved_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'exam_drafts_attempt_id_fkey';
            columns: ['attempt_id'];
            isOneToOne: true;
            referencedRelation: 'attempts';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'exam_drafts_attempt_id_fkey';
            columns: ['attempt_id'];
            isOneToOne: true;
            referencedRelation: 'v_attempt_history';
            referencedColumns: ['attempt_id'];
          },
        ];
      };
      family_billing: {
        Row: {
          parent_id: string;
          trials_used: number;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          parent_id: string;
          trials_used?: number;
          updated_at?: string;
        };
        Update: {
          parent_id?: string;
          trials_used?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'family_billing_parent_id_fkey';
            columns: ['parent_id'];
            isOneToOne: true;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'family_billing_parent_id_fkey';
            columns: ['parent_id'];
            isOneToOne: true;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'family_billing_parent_id_fkey';
            columns: ['parent_id'];
            isOneToOne: true;
            referencedRelation: 'v_section_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'family_billing_parent_id_fkey';
            columns: ['parent_id'];
            isOneToOne: true;
            referencedRelation: 'v_subject_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'family_billing_parent_id_fkey';
            columns: ['parent_id'];
            isOneToOne: true;
            referencedRelation: 'v_unit_test_progress';
            referencedColumns: ['kid_id'];
          },
        ];
      };
      gifts: {
        Row: {
          created_at: string;
          given_at: string | null;
          id: string;
          kid_id: string;
          points: number | null;
          reached_at: string | null;
          streak_days: number | null;
          title: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          given_at?: string | null;
          id?: string;
          kid_id: string;
          points?: number | null;
          reached_at?: string | null;
          streak_days?: number | null;
          title: string;
        };
        Update: {
          created_at?: string;
          given_at?: string | null;
          id?: string;
          kid_id?: string;
          points?: number | null;
          reached_at?: string | null;
          streak_days?: number | null;
          title?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'gifts_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'gifts_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'gifts_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_section_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'gifts_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_subject_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'gifts_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_unit_test_progress';
            referencedColumns: ['kid_id'];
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
        ComputedFields: never;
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
          {
            foreignKeyName: 'kid_sessions_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: true;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'kid_sessions_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: true;
            referencedRelation: 'v_section_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'kid_sessions_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: true;
            referencedRelation: 'v_subject_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'kid_sessions_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: true;
            referencedRelation: 'v_unit_test_progress';
            referencedColumns: ['kid_id'];
          },
        ];
      };
      lab_progress: {
        Row: {
          done: number;
          finished_at: string | null;
          kid_id: string;
          lesson_id: string;
          tasks: string | null;
          total: number;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          done: number;
          finished_at?: string | null;
          kid_id: string;
          lesson_id: string;
          tasks?: string | null;
          total: number;
          updated_at?: string;
        };
        Update: {
          done?: number;
          finished_at?: string | null;
          kid_id?: string;
          lesson_id?: string;
          tasks?: string | null;
          total?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'lab_progress_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'lab_progress_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'lab_progress_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_section_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'lab_progress_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_subject_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'lab_progress_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_unit_test_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'lab_progress_lesson_id_fkey';
            columns: ['lesson_id'];
            isOneToOne: false;
            referencedRelation: 'lessons';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'lab_progress_lesson_id_fkey';
            columns: ['lesson_id'];
            isOneToOne: false;
            referencedRelation: 'v_completable_lessons';
            referencedColumns: ['lesson_id'];
          },
          {
            foreignKeyName: 'lab_progress_lesson_id_fkey';
            columns: ['lesson_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['lesson_id'];
          },
          {
            foreignKeyName: 'lab_progress_lesson_id_fkey';
            columns: ['lesson_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_state';
            referencedColumns: ['lesson_id'];
          },
        ];
      };
      lesson_placements: {
        Row: {
          created_at: string;
          id: string;
          lesson_id: string;
          position: number;
          section_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          lesson_id: string;
          position?: number;
          section_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          lesson_id?: string;
          position?: number;
          section_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'lesson_placements_lesson_id_fkey';
            columns: ['lesson_id'];
            isOneToOne: false;
            referencedRelation: 'lessons';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'lesson_placements_lesson_id_fkey';
            columns: ['lesson_id'];
            isOneToOne: false;
            referencedRelation: 'v_completable_lessons';
            referencedColumns: ['lesson_id'];
          },
          {
            foreignKeyName: 'lesson_placements_lesson_id_fkey';
            columns: ['lesson_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['lesson_id'];
          },
          {
            foreignKeyName: 'lesson_placements_lesson_id_fkey';
            columns: ['lesson_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_state';
            referencedColumns: ['lesson_id'];
          },
          {
            foreignKeyName: 'lesson_placements_section_id_fkey';
            columns: ['section_id'];
            isOneToOne: false;
            referencedRelation: 'sections';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'lesson_placements_section_id_fkey';
            columns: ['section_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['section_id'];
          },
          {
            foreignKeyName: 'lesson_placements_section_id_fkey';
            columns: ['section_id'];
            isOneToOne: false;
            referencedRelation: 'v_section_progress';
            referencedColumns: ['section_id'];
          },
          {
            foreignKeyName: 'lesson_placements_section_id_fkey';
            columns: ['section_id'];
            isOneToOne: false;
            referencedRelation: 'v_unit_test_progress';
            referencedColumns: ['section_id'];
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
          watched_ranges: unknown;
          watched_s: number;
        };
        ComputedFields: never;
        Insert: {
          completed_at?: string | null;
          kid_id: string;
          last_position_s?: number;
          lesson_id: string;
          updated_at?: string;
          watched_pct?: number;
          watched_ranges?: unknown;
          watched_s?: number;
        };
        Update: {
          completed_at?: string | null;
          kid_id?: string;
          last_position_s?: number;
          lesson_id?: string;
          updated_at?: string;
          watched_pct?: number;
          watched_ranges?: unknown;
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
            foreignKeyName: 'lesson_progress_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'lesson_progress_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_section_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'lesson_progress_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_subject_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'lesson_progress_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_unit_test_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'lesson_progress_lesson_id_fkey';
            columns: ['lesson_id'];
            isOneToOne: false;
            referencedRelation: 'lessons';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'lesson_progress_lesson_id_fkey';
            columns: ['lesson_id'];
            isOneToOne: false;
            referencedRelation: 'v_completable_lessons';
            referencedColumns: ['lesson_id'];
          },
          {
            foreignKeyName: 'lesson_progress_lesson_id_fkey';
            columns: ['lesson_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['lesson_id'];
          },
          {
            foreignKeyName: 'lesson_progress_lesson_id_fkey';
            columns: ['lesson_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_state';
            referencedColumns: ['lesson_id'];
          },
        ];
      };
      lesson_recap_covers: {
        Row: {
          created_at: string;
          lesson_id: string;
          recap_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          lesson_id: string;
          recap_id: string;
        };
        Update: {
          created_at?: string;
          lesson_id?: string;
          recap_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'lesson_recap_covers_lesson_id_fkey';
            columns: ['lesson_id'];
            isOneToOne: false;
            referencedRelation: 'lessons';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'lesson_recap_covers_lesson_id_fkey';
            columns: ['lesson_id'];
            isOneToOne: false;
            referencedRelation: 'v_completable_lessons';
            referencedColumns: ['lesson_id'];
          },
          {
            foreignKeyName: 'lesson_recap_covers_lesson_id_fkey';
            columns: ['lesson_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['lesson_id'];
          },
          {
            foreignKeyName: 'lesson_recap_covers_lesson_id_fkey';
            columns: ['lesson_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_state';
            referencedColumns: ['lesson_id'];
          },
          {
            foreignKeyName: 'lesson_recap_covers_recap_id_fkey';
            columns: ['recap_id'];
            isOneToOne: false;
            referencedRelation: 'lessons';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'lesson_recap_covers_recap_id_fkey';
            columns: ['recap_id'];
            isOneToOne: false;
            referencedRelation: 'v_completable_lessons';
            referencedColumns: ['lesson_id'];
          },
          {
            foreignKeyName: 'lesson_recap_covers_recap_id_fkey';
            columns: ['recap_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['lesson_id'];
          },
          {
            foreignKeyName: 'lesson_recap_covers_recap_id_fkey';
            columns: ['recap_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_state';
            referencedColumns: ['lesson_id'];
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
          text_tracks: NonNullable<Json>;
          tracks_version: number;
          updated_at: string;
          upload_started_at: string | null;
        };
        ComputedFields: never;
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
          text_tracks?: NonNullable<Json>;
          tracks_version?: number;
          updated_at?: string;
          upload_started_at?: string | null;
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
          text_tracks?: NonNullable<Json>;
          tracks_version?: number;
          updated_at?: string;
          upload_started_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'lesson_videos_lesson_id_fkey';
            columns: ['lesson_id'];
            isOneToOne: true;
            referencedRelation: 'lessons';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'lesson_videos_lesson_id_fkey';
            columns: ['lesson_id'];
            isOneToOne: true;
            referencedRelation: 'v_completable_lessons';
            referencedColumns: ['lesson_id'];
          },
          {
            foreignKeyName: 'lesson_videos_lesson_id_fkey';
            columns: ['lesson_id'];
            isOneToOne: true;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['lesson_id'];
          },
          {
            foreignKeyName: 'lesson_videos_lesson_id_fkey';
            columns: ['lesson_id'];
            isOneToOne: true;
            referencedRelation: 'v_lesson_state';
            referencedColumns: ['lesson_id'];
          },
        ];
      };
      lessons: {
        Row: {
          created_at: string;
          id: string;
          is_free: boolean;
          kind: string;
          lab_slug: string | null;
          mistakes: NonNullable<Json>;
          notes_md: string;
          position: number;
          published_at: string | null;
          section_id: string;
          status: Database['public']['Enums']['lesson_status'];
          summary: string;
          title: string;
          updated_at: string;
          withdrawn_on: string | null;
          withdrawn_reason: string | null;
          completable: boolean | null;
          missing_parts: string[] | null;
        };
        ComputedFields: 'completable' | 'missing_parts';
        Insert: {
          created_at?: string;
          id?: string;
          is_free?: boolean;
          kind?: string;
          lab_slug?: string | null;
          mistakes?: NonNullable<Json>;
          notes_md?: string;
          position?: number;
          published_at?: string | null;
          section_id: string;
          status?: Database['public']['Enums']['lesson_status'];
          summary?: string;
          title: string;
          updated_at?: string;
          withdrawn_on?: string | null;
          withdrawn_reason?: string | null;
        };
        Update: {
          created_at?: string;
          id?: string;
          is_free?: boolean;
          kind?: string;
          lab_slug?: string | null;
          mistakes?: NonNullable<Json>;
          notes_md?: string;
          position?: number;
          published_at?: string | null;
          section_id?: string;
          status?: Database['public']['Enums']['lesson_status'];
          summary?: string;
          title?: string;
          updated_at?: string;
          withdrawn_on?: string | null;
          withdrawn_reason?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'lessons_section_id_fkey';
            columns: ['section_id'];
            isOneToOne: false;
            referencedRelation: 'sections';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'lessons_section_id_fkey';
            columns: ['section_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['section_id'];
          },
          {
            foreignKeyName: 'lessons_section_id_fkey';
            columns: ['section_id'];
            isOneToOne: false;
            referencedRelation: 'v_section_progress';
            referencedColumns: ['section_id'];
          },
          {
            foreignKeyName: 'lessons_section_id_fkey';
            columns: ['section_id'];
            isOneToOne: false;
            referencedRelation: 'v_unit_test_progress';
            referencedColumns: ['section_id'];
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
        ComputedFields: never;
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
        ComputedFields: never;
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
          {
            foreignKeyName: 'notification_prefs_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: true;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'notification_prefs_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: true;
            referencedRelation: 'v_section_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'notification_prefs_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: true;
            referencedRelation: 'v_subject_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'notification_prefs_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: true;
            referencedRelation: 'v_unit_test_progress';
            referencedColumns: ['kid_id'];
          },
        ];
      };
      notifications: {
        Row: {
          body: string;
          created_at: string;
          data: NonNullable<Json>;
          dedupe_key: string | null;
          id: string;
          kid_id: string | null;
          kind: string;
          read_at: string | null;
          title: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          body?: string;
          created_at?: string;
          data?: NonNullable<Json>;
          dedupe_key?: string | null;
          id?: string;
          kid_id?: never;
          kind: string;
          read_at?: string | null;
          title: string;
          user_id: string;
        };
        Update: {
          body?: string;
          created_at?: string;
          data?: NonNullable<Json>;
          dedupe_key?: string | null;
          id?: string;
          kid_id?: never;
          kind?: string;
          read_at?: string | null;
          title?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'notifications_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'notifications_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'notifications_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_section_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'notifications_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_subject_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'notifications_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_unit_test_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'notifications_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'notifications_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'notifications_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'v_section_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'notifications_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'v_subject_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'notifications_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'v_unit_test_progress';
            referencedColumns: ['kid_id'];
          },
        ];
      };
      panel_sessions: {
        Row: {
          seen_at: string;
          session_id: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          seen_at?: string;
          session_id: string;
          user_id: string;
        };
        Update: {
          seen_at?: string;
          session_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'panel_sessions_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'panel_sessions_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'panel_sessions_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'v_section_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'panel_sessions_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'v_subject_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'panel_sessions_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'v_unit_test_progress';
            referencedColumns: ['kid_id'];
          },
        ];
      };
      parent_sessions: {
        Row: {
          app_device: string | null;
          device_id: string;
          parent_id: string;
          platform: string;
          session_id: string;
          started_at: string;
          web_device: string | null;
        };
        ComputedFields: never;
        Insert: {
          app_device?: string | null;
          device_id: string;
          parent_id: string;
          platform: string;
          session_id: string;
          started_at?: string;
          web_device?: string | null;
        };
        Update: {
          app_device?: string | null;
          device_id?: string;
          parent_id?: string;
          platform?: string;
          session_id?: string;
          started_at?: string;
          web_device?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'parent_sessions_parent_id_fkey';
            columns: ['parent_id'];
            isOneToOne: true;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'parent_sessions_parent_id_fkey';
            columns: ['parent_id'];
            isOneToOne: true;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'parent_sessions_parent_id_fkey';
            columns: ['parent_id'];
            isOneToOne: true;
            referencedRelation: 'v_section_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'parent_sessions_parent_id_fkey';
            columns: ['parent_id'];
            isOneToOne: true;
            referencedRelation: 'v_subject_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'parent_sessions_parent_id_fkey';
            columns: ['parent_id'];
            isOneToOne: true;
            referencedRelation: 'v_unit_test_progress';
            referencedColumns: ['kid_id'];
          },
        ];
      };
      password_resets: {
        Row: {
          expires_at: string;
          ticket_hash: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          expires_at: string;
          ticket_hash: string;
          user_id: string;
        };
        Update: {
          expires_at?: string;
          ticket_hash?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'password_resets_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: true;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'password_resets_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: true;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'password_resets_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: true;
            referencedRelation: 'v_section_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'password_resets_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: true;
            referencedRelation: 'v_subject_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'password_resets_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: true;
            referencedRelation: 'v_unit_test_progress';
            referencedColumns: ['kid_id'];
          },
        ];
      };
      placement_questions: {
        Row: {
          answered_at: string | null;
          is_correct: boolean | null;
          kid_id: string;
          lesson_id: string;
          marks: number;
          position: number;
          question_id: string;
          section_id: string;
        };
        ComputedFields: never;
        Insert: {
          answered_at?: string | null;
          is_correct?: boolean | null;
          kid_id: string;
          lesson_id: string;
          marks: number;
          position: number;
          question_id: string;
          section_id: string;
        };
        Update: {
          answered_at?: string | null;
          is_correct?: boolean | null;
          kid_id?: string;
          lesson_id?: string;
          marks?: number;
          position?: number;
          question_id?: string;
          section_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'placement_questions_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'placement_questions_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'placement_questions_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_section_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'placement_questions_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_subject_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'placement_questions_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_unit_test_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'placement_questions_lesson_id_fkey';
            columns: ['lesson_id'];
            isOneToOne: false;
            referencedRelation: 'lessons';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'placement_questions_lesson_id_fkey';
            columns: ['lesson_id'];
            isOneToOne: false;
            referencedRelation: 'v_completable_lessons';
            referencedColumns: ['lesson_id'];
          },
          {
            foreignKeyName: 'placement_questions_lesson_id_fkey';
            columns: ['lesson_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['lesson_id'];
          },
          {
            foreignKeyName: 'placement_questions_lesson_id_fkey';
            columns: ['lesson_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_state';
            referencedColumns: ['lesson_id'];
          },
          {
            foreignKeyName: 'placement_questions_question_id_fkey';
            columns: ['question_id'];
            isOneToOne: false;
            referencedRelation: 'questions';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'placement_questions_section_id_fkey';
            columns: ['section_id'];
            isOneToOne: false;
            referencedRelation: 'sections';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'placement_questions_section_id_fkey';
            columns: ['section_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['section_id'];
          },
          {
            foreignKeyName: 'placement_questions_section_id_fkey';
            columns: ['section_id'];
            isOneToOne: false;
            referencedRelation: 'v_section_progress';
            referencedColumns: ['section_id'];
          },
          {
            foreignKeyName: 'placement_questions_section_id_fkey';
            columns: ['section_id'];
            isOneToOne: false;
            referencedRelation: 'v_unit_test_progress';
            referencedColumns: ['section_id'];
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
          level: number | null;
          price_cents: number;
          provider: string;
          store_product_id: string | null;
          title: string;
        };
        ComputedFields: never;
        Insert: {
          active?: boolean;
          billing_interval?: string;
          code: string;
          created_at?: string;
          currency?: string;
          id?: string;
          level?: number | null;
          price_cents?: number;
          provider?: string;
          store_product_id?: string | null;
          title: string;
        };
        Update: {
          active?: boolean;
          billing_interval?: string;
          code?: string;
          created_at?: string;
          currency?: string;
          id?: string;
          level?: number | null;
          price_cents?: number;
          provider?: string;
          store_product_id?: string | null;
          title?: string;
        };
        Relationships: [];
      };
      point_events: {
        Row: {
          earned_at: string;
          kid_id: string;
          kind: string;
          points: number;
          ref: string;
        };
        ComputedFields: never;
        Insert: {
          earned_at?: string;
          kid_id: string;
          kind: string;
          points: number;
          ref: string;
        };
        Update: {
          earned_at?: string;
          kid_id?: string;
          kind?: string;
          points?: number;
          ref?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'point_events_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'point_events_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'point_events_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_section_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'point_events_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_subject_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'point_events_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_unit_test_progress';
            referencedColumns: ['kid_id'];
          },
        ];
      };
      practice_answers: {
        Row: {
          answered_at: string;
          is_correct: boolean;
          kid_id: string;
          question_id: string;
        };
        ComputedFields: never;
        Insert: {
          answered_at?: string;
          is_correct: boolean;
          kid_id: string;
          question_id: string;
        };
        Update: {
          answered_at?: string;
          is_correct?: boolean;
          kid_id?: string;
          question_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'practice_answers_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'practice_answers_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'practice_answers_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_section_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'practice_answers_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_subject_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'practice_answers_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_unit_test_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'practice_answers_question_id_fkey';
            columns: ['question_id'];
            isOneToOne: false;
            referencedRelation: 'questions';
            referencedColumns: ['id'];
          },
        ];
      };
      profiles: {
        Row: {
          created_at: string;
          deactivated_at: string | null;
          display_name: string | null;
          id: string;
          parent_id: string | null;
          role: Database['public']['Enums']['app_role'];
          school_year: number | null;
          updated_at: string;
          username: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          deactivated_at?: string | null;
          display_name?: string | null;
          id: string;
          parent_id?: string | null;
          role?: Database['public']['Enums']['app_role'];
          school_year?: number | null;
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
          school_year?: number | null;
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
          {
            foreignKeyName: 'profiles_parent_id_fkey';
            columns: ['parent_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'profiles_parent_id_fkey';
            columns: ['parent_id'];
            isOneToOne: false;
            referencedRelation: 'v_section_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'profiles_parent_id_fkey';
            columns: ['parent_id'];
            isOneToOne: false;
            referencedRelation: 'v_subject_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'profiles_parent_id_fkey';
            columns: ['parent_id'];
            isOneToOne: false;
            referencedRelation: 'v_unit_test_progress';
            referencedColumns: ['kid_id'];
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
        ComputedFields: never;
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
          {
            foreignKeyName: 'push_tickets_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'push_tickets_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'v_section_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'push_tickets_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'v_subject_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'push_tickets_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'v_unit_test_progress';
            referencedColumns: ['kid_id'];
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
        ComputedFields: never;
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
          {
            foreignKeyName: 'push_tokens_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'push_tokens_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'v_section_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'push_tokens_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'v_subject_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'push_tokens_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'v_unit_test_progress';
            referencedColumns: ['kid_id'];
          },
        ];
      };
      question_help: {
        Row: {
          asked_at: string;
          attempt_id: string;
          in_practice: boolean;
          question_id: string;
        };
        ComputedFields: never;
        Insert: {
          asked_at?: string;
          attempt_id: string;
          in_practice: boolean;
          question_id: string;
        };
        Update: {
          asked_at?: string;
          attempt_id?: string;
          in_practice?: boolean;
          question_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'question_help_attempt_id_fkey';
            columns: ['attempt_id'];
            isOneToOne: false;
            referencedRelation: 'attempts';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'question_help_attempt_id_fkey';
            columns: ['attempt_id'];
            isOneToOne: false;
            referencedRelation: 'v_attempt_history';
            referencedColumns: ['attempt_id'];
          },
          {
            foreignKeyName: 'question_help_question_id_fkey';
            columns: ['question_id'];
            isOneToOne: false;
            referencedRelation: 'questions';
            referencedColumns: ['id'];
          },
        ];
      };
      question_keys: {
        Row: {
          answer_key: NonNullable<Json>;
          figure_source: Json | null;
          question_id: string;
          solution_figure: Json | null;
          solution_md: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          answer_key: NonNullable<Json>;
          figure_source?: Json | null;
          question_id: string;
          solution_figure?: Json | null;
          solution_md?: string;
          updated_at?: string;
        };
        Update: {
          answer_key?: NonNullable<Json>;
          figure_source?: Json | null;
          question_id?: string;
          solution_figure?: Json | null;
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
      question_lessons: {
        Row: {
          lesson_id: string;
          question_id: string;
        };
        ComputedFields: never;
        Insert: {
          lesson_id: string;
          question_id: string;
        };
        Update: {
          lesson_id?: string;
          question_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'question_lessons_lesson_id_fkey';
            columns: ['lesson_id'];
            isOneToOne: false;
            referencedRelation: 'lessons';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'question_lessons_lesson_id_fkey';
            columns: ['lesson_id'];
            isOneToOne: false;
            referencedRelation: 'v_completable_lessons';
            referencedColumns: ['lesson_id'];
          },
          {
            foreignKeyName: 'question_lessons_lesson_id_fkey';
            columns: ['lesson_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['lesson_id'];
          },
          {
            foreignKeyName: 'question_lessons_lesson_id_fkey';
            columns: ['lesson_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_state';
            referencedColumns: ['lesson_id'];
          },
          {
            foreignKeyName: 'question_lessons_question_id_fkey';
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
          figure: Json | null;
          id: string;
          image_path: string | null;
          marks: number;
          options: Json | null;
          stem_md: string;
          tags: string[];
          type: Database['public']['Enums']['question_type'];
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          calculator?: boolean;
          created_at?: string;
          created_by?: string | null;
          figure?: Json | null;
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
          figure?: Json | null;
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
          {
            foreignKeyName: 'questions_created_by_fkey';
            columns: ['created_by'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'questions_created_by_fkey';
            columns: ['created_by'];
            isOneToOne: false;
            referencedRelation: 'v_section_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'questions_created_by_fkey';
            columns: ['created_by'];
            isOneToOne: false;
            referencedRelation: 'v_subject_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'questions_created_by_fkey';
            columns: ['created_by'];
            isOneToOne: false;
            referencedRelation: 'v_unit_test_progress';
            referencedColumns: ['kid_id'];
          },
        ];
      };
      rate_limits: {
        Row: {
          count: number;
          key: string;
          window_start: string;
        };
        ComputedFields: never;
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
      saved_lessons: {
        Row: {
          created_at: string;
          kid_id: string;
          lesson_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          kid_id?: string;
          lesson_id: string;
        };
        Update: {
          created_at?: string;
          kid_id?: string;
          lesson_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'saved_lessons_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'saved_lessons_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'saved_lessons_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_section_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'saved_lessons_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_subject_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'saved_lessons_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_unit_test_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'saved_lessons_lesson_id_fkey';
            columns: ['lesson_id'];
            isOneToOne: false;
            referencedRelation: 'lessons';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'saved_lessons_lesson_id_fkey';
            columns: ['lesson_id'];
            isOneToOne: false;
            referencedRelation: 'v_completable_lessons';
            referencedColumns: ['lesson_id'];
          },
          {
            foreignKeyName: 'saved_lessons_lesson_id_fkey';
            columns: ['lesson_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['lesson_id'];
          },
          {
            foreignKeyName: 'saved_lessons_lesson_id_fkey';
            columns: ['lesson_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_state';
            referencedColumns: ['lesson_id'];
          },
        ];
      };
      sections: {
        Row: {
          book: string | null;
          created_at: string;
          ever_published: boolean;
          exams_only: boolean;
          id: string;
          position: number;
          published: boolean;
          subject_id: string;
          title: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          book?: string | null;
          created_at?: string;
          ever_published?: boolean;
          exams_only?: boolean;
          id?: string;
          position?: number;
          published?: boolean;
          subject_id: string;
          title: string;
          updated_at?: string;
        };
        Update: {
          book?: string | null;
          created_at?: string;
          ever_published?: boolean;
          exams_only?: boolean;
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
          {
            foreignKeyName: 'sections_subject_id_fkey';
            columns: ['subject_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['subject_id'];
          },
          {
            foreignKeyName: 'sections_subject_id_fkey';
            columns: ['subject_id'];
            isOneToOne: false;
            referencedRelation: 'v_unit_test_progress';
            referencedColumns: ['subject_id'];
          },
        ];
      };
      storage_deletions: {
        Row: {
          bucket: string;
          failed_at: string | null;
          path: string;
          queued_at: string;
        };
        ComputedFields: never;
        Insert: {
          bucket: string;
          failed_at?: string | null;
          path: string;
          queued_at?: string;
        };
        Update: {
          bucket?: string;
          failed_at?: string | null;
          path?: string;
          queued_at?: string;
        };
        Relationships: [];
      };
      study_plans: {
        Row: {
          exam_book: string | null;
          exam_on: string | null;
          kid_id: string;
          reminder_days: number[];
          reminder_minute: number;
          updated_at: string;
          weekly_goal: number;
        };
        ComputedFields: never;
        Insert: {
          exam_book?: string | null;
          exam_on?: string | null;
          kid_id: string;
          reminder_days?: number[];
          reminder_minute?: number;
          updated_at?: string;
          weekly_goal?: number;
        };
        Update: {
          exam_book?: string | null;
          exam_on?: string | null;
          kid_id?: string;
          reminder_days?: number[];
          reminder_minute?: number;
          updated_at?: string;
          weekly_goal?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'study_plans_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: true;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'study_plans_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: true;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'study_plans_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: true;
            referencedRelation: 'v_section_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'study_plans_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: true;
            referencedRelation: 'v_subject_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'study_plans_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: true;
            referencedRelation: 'v_unit_test_progress';
            referencedColumns: ['kid_id'];
          },
        ];
      };
      subjects: {
        Row: {
          created_at: string;
          ever_published: boolean;
          id: string;
          position: number;
          published: boolean;
          school_year: number;
          slug: string;
          title: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          ever_published?: boolean;
          id?: string;
          position?: number;
          published?: boolean;
          school_year?: number;
          slug: string;
          title: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          ever_published?: boolean;
          id?: string;
          position?: number;
          published?: boolean;
          school_year?: number;
          slug?: string;
          title?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      subscriptions: {
        Row: {
          auto_renew: boolean;
          created_at: string;
          current_period_end: string | null;
          environment: string;
          grace_ends_at: string | null;
          id: string;
          last_event_at: string | null;
          parent_id: string;
          pending_plan_id: string | null;
          plan_id: string;
          provider: string | null;
          provider_ref: string | null;
          status: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          auto_renew?: boolean;
          created_at?: string;
          current_period_end?: string | null;
          environment?: string;
          grace_ends_at?: string | null;
          id?: string;
          last_event_at?: string | null;
          parent_id: string;
          pending_plan_id?: string | null;
          plan_id: string;
          provider?: string | null;
          provider_ref?: string | null;
          status?: string;
          updated_at?: string;
        };
        Update: {
          auto_renew?: boolean;
          created_at?: string;
          current_period_end?: string | null;
          environment?: string;
          grace_ends_at?: string | null;
          id?: string;
          last_event_at?: string | null;
          parent_id?: string;
          pending_plan_id?: string | null;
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
            foreignKeyName: 'subscriptions_parent_id_fkey';
            columns: ['parent_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'subscriptions_parent_id_fkey';
            columns: ['parent_id'];
            isOneToOne: false;
            referencedRelation: 'v_section_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'subscriptions_parent_id_fkey';
            columns: ['parent_id'];
            isOneToOne: false;
            referencedRelation: 'v_subject_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'subscriptions_parent_id_fkey';
            columns: ['parent_id'];
            isOneToOne: false;
            referencedRelation: 'v_unit_test_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'subscriptions_pending_plan_id_fkey';
            columns: ['pending_plan_id'];
            isOneToOne: false;
            referencedRelation: 'plans';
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
      totp_steps: {
        Row: {
          confirmed_at: string | null;
          last_step: number | null;
          pending_expires_at: string | null;
          pending_secret_enc: string | null;
          secret_enc: string | null;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          confirmed_at?: string | null;
          last_step?: number | null;
          pending_expires_at?: string | null;
          pending_secret_enc?: string | null;
          secret_enc?: string | null;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          confirmed_at?: string | null;
          last_step?: number | null;
          pending_expires_at?: string | null;
          pending_secret_enc?: string | null;
          secret_enc?: string | null;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'totp_steps_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: true;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'totp_steps_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: true;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'totp_steps_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: true;
            referencedRelation: 'v_section_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'totp_steps_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: true;
            referencedRelation: 'v_subject_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'totp_steps_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: true;
            referencedRelation: 'v_unit_test_progress';
            referencedColumns: ['kid_id'];
          },
        ];
      };
      trial_memory: {
        Row: {
          expires_at: string;
          hash: string;
          used: number;
        };
        ComputedFields: never;
        Insert: {
          expires_at: string;
          hash: string;
          used: number;
        };
        Update: {
          expires_at?: string;
          hash?: string;
          used?: number;
        };
        Relationships: [];
      };
      verified_sessions: {
        Row: {
          method: string;
          session_id: string;
          user_id: string;
          verified_at: string;
        };
        ComputedFields: never;
        Insert: {
          method: string;
          session_id: string;
          user_id: string;
          verified_at?: string;
        };
        Update: {
          method?: string;
          session_id?: string;
          user_id?: string;
          verified_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'verified_sessions_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'verified_sessions_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'verified_sessions_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'v_section_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'verified_sessions_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'v_subject_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'verified_sessions_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'v_unit_test_progress';
            referencedColumns: ['kid_id'];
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
        ComputedFields: never;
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
          {
            foreignKeyName: 'weekly_reports_parent_id_fkey';
            columns: ['parent_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'weekly_reports_parent_id_fkey';
            columns: ['parent_id'];
            isOneToOne: false;
            referencedRelation: 'v_section_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'weekly_reports_parent_id_fkey';
            columns: ['parent_id'];
            isOneToOne: false;
            referencedRelation: 'v_subject_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'weekly_reports_parent_id_fkey';
            columns: ['parent_id'];
            isOneToOne: false;
            referencedRelation: 'v_unit_test_progress';
            referencedColumns: ['kid_id'];
          },
        ];
      };
      whatsapp_steps: {
        Row: {
          pending_expires_at: string | null;
          pending_phone_e164: string | null;
          phone_e164: string | null;
          updated_at: string;
          user_id: string;
          verified_at: string | null;
        };
        ComputedFields: never;
        Insert: {
          pending_expires_at?: string | null;
          pending_phone_e164?: string | null;
          phone_e164?: string | null;
          updated_at?: string;
          user_id: string;
          verified_at?: string | null;
        };
        Update: {
          pending_expires_at?: string | null;
          pending_phone_e164?: string | null;
          phone_e164?: string | null;
          updated_at?: string;
          user_id?: string;
          verified_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'whatsapp_steps_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: true;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'whatsapp_steps_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: true;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'whatsapp_steps_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: true;
            referencedRelation: 'v_section_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'whatsapp_steps_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: true;
            referencedRelation: 'v_subject_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'whatsapp_steps_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: true;
            referencedRelation: 'v_unit_test_progress';
            referencedColumns: ['kid_id'];
          },
        ];
      };
    };
    Views: {
      v_attempt_history: {
        Row: {
          assessment_id: string;
          assessment_title: string;
          attempt_id: string;
          attempt_number: number | null;
          counts_for_grade: boolean | null;
          deadline_at: string | null;
          kid_id: string;
          kind: Database['public']['Enums']['assessment_kind'];
          lesson_id: string | null;
          lesson_title: string | null;
          max_attempts: number | null;
          max_score: number | null;
          percent: number | null;
          score: number | null;
          section_id: string | null;
          started_at: string;
          status: Database['public']['Enums']['attempt_status'];
          subject_id: string | null;
          submitted_at: string | null;
        };
        ComputedFields: never;
        Relationships: [
          {
            foreignKeyName: 'assessments_lesson_id_fkey';
            columns: ['lesson_id'];
            isOneToOne: false;
            referencedRelation: 'lessons';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'assessments_lesson_id_fkey';
            columns: ['lesson_id'];
            isOneToOne: false;
            referencedRelation: 'v_completable_lessons';
            referencedColumns: ['lesson_id'];
          },
          {
            foreignKeyName: 'assessments_lesson_id_fkey';
            columns: ['lesson_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['lesson_id'];
          },
          {
            foreignKeyName: 'assessments_lesson_id_fkey';
            columns: ['lesson_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_state';
            referencedColumns: ['lesson_id'];
          },
          {
            foreignKeyName: 'attempts_assessment_id_fkey';
            columns: ['assessment_id'];
            isOneToOne: false;
            referencedRelation: 'assessments';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'attempts_assessment_id_fkey';
            columns: ['assessment_id'];
            isOneToOne: false;
            referencedRelation: 'v_unit_test_progress';
            referencedColumns: ['assessment_id'];
          },
          {
            foreignKeyName: 'attempts_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'attempts_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'attempts_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_section_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'attempts_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_subject_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'attempts_kid_id_fkey';
            columns: ['kid_id'];
            isOneToOne: false;
            referencedRelation: 'v_unit_test_progress';
            referencedColumns: ['kid_id'];
          },
          {
            foreignKeyName: 'sections_subject_id_fkey';
            columns: ['subject_id'];
            isOneToOne: false;
            referencedRelation: 'subjects';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'sections_subject_id_fkey';
            columns: ['subject_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['subject_id'];
          },
          {
            foreignKeyName: 'sections_subject_id_fkey';
            columns: ['subject_id'];
            isOneToOne: false;
            referencedRelation: 'v_unit_test_progress';
            referencedColumns: ['subject_id'];
          },
        ];
      };
      v_completable_lessons: {
        Row: {
          lesson_id: string;
        };
        ComputedFields: never;
        Insert: {
          lesson_id?: string | null;
        };
        Update: {
          lesson_id?: string | null;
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
        ComputedFields: never;
        Relationships: [];
      };
      v_lesson_progress: {
        Row: {
          best_exam_pct: number | null;
          best_quiz_pct: number | null;
          completable: boolean | null;
          completed_at: string | null;
          exam_attempts_used: number | null;
          exam_max_attempts: number | null;
          kid_id: string;
          kind: string;
          last_activity_at: string | null;
          last_position_s: number | null;
          lesson_id: string;
          lesson_position: number;
          lesson_title: string;
          quiz_attempts_submitted: number | null;
          section_id: string;
          section_position: number;
          status: string | null;
          subject_id: string;
          subject_position: number;
          watched_pct: number | null;
        };
        ComputedFields: never;
        Relationships: [];
      };
      v_lesson_state: {
        Row: {
          has_lab: boolean | null;
          has_notes: boolean | null;
          has_quiz: boolean | null;
          has_video: boolean | null;
          in_use: boolean | null;
          kind: string;
          lesson_id: string;
          published: boolean | null;
          section_id: string;
        };
        ComputedFields: never;
        Relationships: [
          {
            foreignKeyName: 'lessons_section_id_fkey';
            columns: ['section_id'];
            isOneToOne: false;
            referencedRelation: 'sections';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'lessons_section_id_fkey';
            columns: ['section_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['section_id'];
          },
          {
            foreignKeyName: 'lessons_section_id_fkey';
            columns: ['section_id'];
            isOneToOne: false;
            referencedRelation: 'v_section_progress';
            referencedColumns: ['section_id'];
          },
          {
            foreignKeyName: 'lessons_section_id_fkey';
            columns: ['section_id'];
            isOneToOne: false;
            referencedRelation: 'v_unit_test_progress';
            referencedColumns: ['section_id'];
          },
        ];
      };
      v_section_progress: {
        Row: {
          avg_best_exam_pct: number | null;
          book: string | null;
          completed_pct: number | null;
          kid_id: string;
          last_activity_at: string | null;
          lessons_completed: number | null;
          lessons_total: number | null;
          section_id: string;
          section_position: number;
          section_title: string;
          subject_id: string;
        };
        ComputedFields: never;
        Relationships: [
          {
            foreignKeyName: 'sections_subject_id_fkey';
            columns: ['subject_id'];
            isOneToOne: false;
            referencedRelation: 'subjects';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'sections_subject_id_fkey';
            columns: ['subject_id'];
            isOneToOne: false;
            referencedRelation: 'v_lesson_progress';
            referencedColumns: ['subject_id'];
          },
          {
            foreignKeyName: 'sections_subject_id_fkey';
            columns: ['subject_id'];
            isOneToOne: false;
            referencedRelation: 'v_unit_test_progress';
            referencedColumns: ['subject_id'];
          },
        ];
      };
      v_subject_progress: {
        Row: {
          avg_best_exam_pct: number | null;
          completed_pct: number | null;
          kid_id: string;
          last_activity_at: string | null;
          lessons_completed: number | null;
          lessons_total: number | null;
          subject_id: string | null;
          subject_position: number | null;
          subject_slug: string | null;
          subject_title: string | null;
        };
        ComputedFields: never;
        Relationships: [];
      };
      v_unit_test_progress: {
        Row: {
          assessment_id: string;
          attempts_used: number | null;
          best_pct: number | null;
          kid_id: string;
          last_attempt_at: string | null;
          lessons_done: number | null;
          lessons_total: number | null;
          locked: boolean | null;
          max_attempts: number | null;
          section_id: string;
          section_position: number;
          status: string | null;
          subject_id: string;
          subject_position: number;
          time_limit_s: number | null;
          title: string;
        };
        ComputedFields: never;
        Relationships: [];
      };
    };
    Functions: {
      admin_attachment_kids: {
        Args: Record<PropertyKey, never>;
        Returns: {
          display_name: string;
          kid_id: string;
          username: string;
        }[];
      };
      admin_find_kids: {
        Args: { p_query: string };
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
          deactivated_at: string;
          display_name: string;
          email: string;
          id: string;
          invite_pending: boolean;
          kid_count: number;
          last_sign_in_at: string;
          parent_id: string;
          parent_name: string;
          role: Database['public']['Enums']['app_role'];
          second_steps: string[];
          total_count: number;
          username: string;
        }[];
      };
      admin_question_misses: {
        Args: { p_limit?: number };
        Returns: {
          answers: number;
          question_id: string;
          stem_md: string;
          type: string;
          where_used: string;
          wrong: number;
          wrong_pct: number;
        }[];
      };
      admin_section_usage: {
        Args: Record<PropertyKey, never>;
        Returns: {
          avg_exam_pct: number;
          kids_started: number;
          lessons_completed: number;
          lessons_live: number;
          section_id: string;
          section_title: string;
          subject_id: string;
          subject_title: string;
        }[];
      };
      admin_set_deactivated: { Args: { p_deactivated: boolean; p_user: string }; Returns: string };
      admin_set_lessons_free: {
        Args: { p_free: boolean; p_lesson?: string; p_section?: string };
        Returns: number;
      };
      admin_usage_summary: {
        Args: Record<PropertyKey, never>;
        Returns: {
          active_30d: number;
          active_7d: number;
          avg_exam_pct: number;
          kids_total: number;
          lessons_completed: number;
          lessons_completed_30d: number;
        }[];
      };
      assert_can_see_kid: { Args: { p_kid: string }; Returns: undefined };
      assert_parent_of: { Args: { p_kid: string }; Returns: undefined };
      assert_strong_user: { Args: Record<PropertyKey, never>; Returns: string };
      assessment_is_live: { Args: { p_assessment: string }; Returns: boolean };
      attachment_may_add: {
        Args: { p_class: string; p_kid: string; p_lesson: string; p_user: string };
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
      attachment_may_remove: { Args: { p_created_by: string; p_user: string }; Returns: boolean };
      auth_lock_check: {
        Args: {
          p_kind: string;
          p_lock_s: number;
          p_max: number;
          p_subject: string;
          p_valid: boolean;
        };
        Returns: boolean;
      };
      award_points: {
        Args: { p_kid: string; p_kind: string; p_points: number; p_ref: string };
        Returns: undefined;
      };
      can_access_lesson: { Args: { lesson: string; user: string }; Returns: boolean };
      can_access_section: { Args: { section: string; user: string }; Returns: boolean };
      can_add_attachment: {
        Args: { p_class: string; p_kid: string; p_lesson: string };
        Returns: boolean;
      };
      can_finish_attempt: { Args: { attempt: string; user: string }; Returns: boolean };
      can_read_attachment: {
        Args: { p_class: string; p_created_by: string; p_kid: string; p_lesson: string };
        Returns: boolean;
      };
      can_remove_attachment: { Args: { p_created_by: string }; Returns: boolean };
      can_see_attempt: { Args: { attempt: string }; Returns: boolean };
      can_see_kid: { Args: { kid: string }; Returns: boolean };
      chapter_exam_best_pct: { Args: { p_kid: string; p_section: string }; Returns: number };
      chapter_exam_bests: {
        Args: { p_kids: string[] };
        Returns: {
          best_pct: number;
          kid_id: string;
          section_id: string;
        }[];
      };
      chapter_grades: {
        Args: { p_kids: string[]; p_subject?: string };
        Returns: {
          grade_pct: number;
          kid_id: string;
        }[];
      };
      chapter_labs: {
        Args: Record<PropertyKey, never>;
        Returns: {
          lab_position: number;
          lab_slug: string;
          section_id: string;
          title: string;
        }[];
      };
      check_rate_limit: { Args: { key: string; max: number; window_s: number }; Returns: boolean };
      claim_notification_events: {
        Args: { p_limit?: number };
        Returns: {
          claimed_at: string | null;
          created_at: string;
          entity_id: string;
          id: string;
          kind: string;
          last_error: string | null;
          processed_at: string | null;
          tries: number;
        }[];
        SetofOptions: {
          from: '*';
          to: 'notification_events';
          isOneToOne: false;
          isSetofReturn: true;
        };
      };
      claim_parent_session: {
        Args: { p_device: string; p_parent: string; p_platform: string; p_session: string };
        Returns: boolean;
      };
      class_lesson_progress: {
        Args: { p_class: string };
        Returns: {
          best_exam_pct: number | null;
          best_quiz_pct: number | null;
          completable: boolean | null;
          completed_at: string | null;
          exam_attempts_used: number | null;
          exam_max_attempts: number | null;
          kid_id: string;
          kind: string;
          last_activity_at: string | null;
          last_position_s: number | null;
          lesson_id: string;
          lesson_position: number;
          lesson_title: string;
          quiz_attempts_submitted: number | null;
          section_id: string;
          section_position: number;
          status: string | null;
          subject_id: string;
          subject_position: number;
          watched_pct: number | null;
        }[];
        SetofOptions: {
          from: '*';
          to: 'v_lesson_progress';
          isOneToOne: false;
          isSetofReturn: true;
        };
      };
      class_progress_by_kid: {
        Args: { p_class: string };
        Returns: {
          kid_id: string;
          lessons: Json;
        }[];
      };
      coming_soon_lessons: {
        Args: { p_kid: string };
        Returns: {
          best_exam_pct: number | null;
          best_quiz_pct: number | null;
          completable: boolean | null;
          completed_at: string | null;
          exam_attempts_used: number | null;
          exam_max_attempts: number | null;
          kid_id: string;
          kind: string;
          last_activity_at: string | null;
          last_position_s: number | null;
          lesson_id: string;
          lesson_position: number;
          lesson_title: string;
          quiz_attempts_submitted: number | null;
          section_id: string;
          section_position: number;
          status: string | null;
          subject_id: string;
          subject_position: number;
          watched_pct: number | null;
        }[];
        SetofOptions: {
          from: '*';
          to: 'v_lesson_progress';
          isOneToOne: false;
          isSetofReturn: true;
        };
      };
      coming_soon_placements: {
        Args: { p_kid: string };
        Returns: {
          lesson_id: string;
          position: number;
          section_id: string;
        }[];
      };
      completable: {
        Args: {
          l: Omit<
            Database['public']['Tables']['lessons']['Row'],
            Database['public']['Tables']['lessons']['ComputedFields']
          >;
        };
        Returns: boolean;
      };
      complete_kid_sign_in: {
        Args: { p_code: string; p_device: string; p_kid: string; p_session: string };
        Returns: boolean;
      };
      complete_lesson_ids: { Args: Record<PropertyKey, never>; Returns: string[] };
      complete_lessons_only: { Args: Record<PropertyKey, never>; Returns: boolean };
      confirm_second_step: {
        Args: {
          p_first_only: boolean;
          p_last_step: number;
          p_method: string;
          p_pending: string;
          p_user: string;
        };
        Returns: boolean;
      };
      consent_sha256: { Args: { p_text: string }; Returns: string };
      content_open_for: { Args: { user: string }; Returns: boolean };
      current_app_role: {
        Args: Record<PropertyKey, never>;
        Returns: Database['public']['Enums']['app_role'];
      };
      daily_pool: {
        Args: { p_kid: string };
        Returns: {
          attempt_id: string;
          lesson_id: string;
          marks: number;
          question_id: string;
          seen_at: string;
        }[];
      };
      discard_lesson_import: { Args: { p_lesson_id: string }; Returns: undefined };
      dispatch_notifications_if_due: { Args: Record<PropertyKey, never>; Returns: number };
      draw_daily_questions: {
        Args: { p_kid: string };
        Returns: {
          answered_at: string | null;
          attempt_id: string;
          day: string;
          is_correct: boolean | null;
          kid_id: string;
          lesson_id: string;
          marks: number;
          position: number;
          question_id: string;
        }[];
        SetofOptions: {
          from: '*';
          to: 'daily_questions';
          isOneToOne: false;
          isSetofReturn: true;
        };
      };
      draw_placement: { Args: { p_book: string; p_kid: string }; Returns: number };
      email_code_locked_for: { Args: { p_address: string }; Returns: number };
      end_session: { Args: { p_session: string; p_user: string }; Returns: undefined };
      exam_key_revealed: { Args: { p_exam: string; p_question?: string }; Returns: boolean };
      exam_only_section_ids: { Args: Record<PropertyKey, never>; Returns: string[] };
      family_billing_state: { Args: { p_parent: string }; Returns: Json };
      family_max_kids: { Args: Record<PropertyKey, never>; Returns: number };
      find_kid_code: {
        Args: { p_hash: string };
        Returns: {
          code_id: string;
          kid_first_name: string;
          kid_id: string;
          parent_id: string;
        }[];
      };
      find_parent_by_phone: { Args: { p_phone: string }; Returns: string };
      finish_new_kid: { Args: { p_details: Json; p_kid: string }; Returns: undefined };
      fresh_question_assessments: {
        Args: Record<PropertyKey, never>;
        Returns: {
          assessment_id: string;
        }[];
      };
      give_gift: { Args: { p_kid: string; p_streak?: boolean }; Returns: undefined };
      grant_free_week: {
        Args: { p_kid: string; p_memory?: string[]; p_parent: string };
        Returns: string;
      };
      guard_call: {
        Args: {
          p_allow_weak: boolean;
          p_key: string;
          p_limits: Json;
          p_roles: Database['public']['Enums']['app_role'][];
          p_session: string;
          p_user: string;
        };
        Returns: Json;
      };
      hidden_exam_attempt_ids: { Args: Record<PropertyKey, never>; Returns: string[] };
      hook_password_verification_attempt: { Args: { event: Json }; Returns: Json };
      housekeeping_if_due: { Args: Record<PropertyKey, never>; Returns: number };
      import_content_lesson: {
        Args: { p_pack: Json; p_section_id: string; p_source_key: string };
        Returns: Json;
      };
      import_lesson_pack: { Args: { p_pack: Json; p_section_id: string }; Returns: string };
      import_lesson_pack_with_refs: { Args: { p_pack: Json; p_section_id: string }; Returns: Json };
      in_class: { Args: { class: string }; Returns: boolean };
      inbox_kinds: { Args: { p_kinds: string[] }; Returns: string[] };
      invite_target: {
        Args: { p_email: string };
        Returns: {
          confirmed: boolean;
          invited: boolean;
          role: string;
          user_id: string;
        }[];
      };
      invoke_scheduled_function: { Args: { p_body?: Json; p_name: string }; Returns: number };
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean };
      is_editor: { Args: Record<PropertyKey, never>; Returns: boolean };
      is_parent_of: { Args: { kid: string }; Returns: boolean };
      issue_device_code: {
        Args: { p_hash: string; p_kid: string; p_parent: string };
        Returns: string;
      };
      issue_kid_code: { Args: { p_by: string; p_hash: string; p_kid: string }; Returns: string };
      kid_attempt_history: {
        Args: { p_before?: string; p_kid: string; p_lesson?: string; p_limit?: number };
        Returns: {
          assessment_id: string;
          assessment_title: string;
          attempt_id: string;
          attempt_number: number | null;
          counts_for_grade: boolean | null;
          deadline_at: string | null;
          kid_id: string;
          kind: Database['public']['Enums']['assessment_kind'];
          lesson_id: string | null;
          lesson_title: string | null;
          max_attempts: number | null;
          max_score: number | null;
          percent: number | null;
          score: number | null;
          section_id: string | null;
          started_at: string;
          status: Database['public']['Enums']['attempt_status'];
          subject_id: string | null;
          submitted_at: string | null;
        }[];
        SetofOptions: {
          from: '*';
          to: 'v_attempt_history';
          isOneToOne: false;
          isSetofReturn: true;
        };
      };
      kid_consent: {
        Args: { p_kid: string };
        Returns: {
          accepted_at: string;
          recorded_by_admin: boolean;
          version: string;
          words: string;
        }[];
      };
      kid_has_access: { Args: { kid: string }; Returns: boolean };
      kid_labs: {
        Args: { p_kid: string };
        Returns: {
          done: number;
          finished_at: string;
          lab_slug: string;
          lesson_id: string;
          tasks: string;
          total: number;
        }[];
      };
      kid_lesson_placements: {
        Args: { p_kid: string };
        Returns: {
          lesson_id: string;
          position: number;
          section_id: string;
        }[];
      };
      kid_lesson_progress: {
        Args: { p_kid: string; p_subject?: string };
        Returns: {
          best_exam_pct: number | null;
          best_quiz_pct: number | null;
          completable: boolean | null;
          completed_at: string | null;
          exam_attempts_used: number | null;
          exam_max_attempts: number | null;
          kid_id: string;
          kind: string;
          last_activity_at: string | null;
          last_position_s: number | null;
          lesson_id: string;
          lesson_position: number;
          lesson_title: string;
          quiz_attempts_submitted: number | null;
          section_id: string;
          section_position: number;
          status: string | null;
          subject_id: string;
          subject_position: number;
          watched_pct: number | null;
        }[];
        SetofOptions: {
          from: '*';
          to: 'v_lesson_progress';
          isOneToOne: false;
          isSetofReturn: true;
        };
      };
      kid_mistake_chapters: {
        Args: { p_kid: string };
        Returns: {
          book: string;
          mistakes: number;
          section_id: string;
          section_position: number;
          section_title: string;
        }[];
      };
      kid_mistakes: {
        Args: { p_kid: string };
        Returns: {
          lesson_id: string;
          lesson_title: string;
          mistakes: number;
        }[];
      };
      kid_outline: { Args: { p_kid: string }; Returns: Json };
      kid_rewards: { Args: { p_kid: string }; Returns: Json };
      kid_section_progress: {
        Args: { p_kid: string; p_subject?: string };
        Returns: {
          avg_best_exam_pct: number | null;
          book: string | null;
          completed_pct: number | null;
          kid_id: string;
          last_activity_at: string | null;
          lessons_completed: number | null;
          lessons_total: number | null;
          section_id: string;
          section_position: number;
          section_title: string;
          subject_id: string;
        }[];
        SetofOptions: {
          from: '*';
          to: 'v_section_progress';
          isOneToOne: false;
          isSetofReturn: true;
        };
      };
      kid_study_days: {
        Args: { p_kid: string; p_zone: string };
        Returns: {
          day: string;
        }[];
      };
      kid_subject_progress: {
        Args: { p_kid: string };
        Returns: {
          avg_best_exam_pct: number | null;
          completed_pct: number | null;
          kid_id: string;
          last_activity_at: string | null;
          lessons_completed: number | null;
          lessons_total: number | null;
          subject_id: string | null;
          subject_position: number | null;
          subject_slug: string | null;
          subject_title: string | null;
        }[];
        SetofOptions: {
          from: '*';
          to: 'v_subject_progress';
          isOneToOne: false;
          isSetofReturn: true;
        };
      };
      kid_time_spent: {
        Args: { p_kid: string };
        Returns: {
          exam_s: number;
          exams: number;
          video_s: number;
        }[];
      };
      kid_unit_test_progress: {
        Args: { p_kid: string; p_subject?: string };
        Returns: {
          assessment_id: string;
          attempts_used: number | null;
          best_pct: number | null;
          kid_id: string;
          last_attempt_at: string | null;
          lessons_done: number | null;
          lessons_total: number | null;
          locked: boolean | null;
          max_attempts: number | null;
          section_id: string;
          section_position: number;
          status: string | null;
          subject_id: string;
          subject_position: number;
          time_limit_s: number | null;
          title: string;
        }[];
        SetofOptions: {
          from: '*';
          to: 'v_unit_test_progress';
          isOneToOne: false;
          isSetofReturn: true;
        };
      };
      kids_progress_summary: {
        Args: { p_class?: string; p_subject?: string };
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
      kids_who_can_open: { Args: { p_lesson: string }; Returns: string[] };
      lesson_completable: { Args: { p_lesson: string }; Returns: boolean };
      lesson_is_complete: { Args: { p_lesson: string }; Returns: boolean };
      lesson_is_live: { Args: { lesson: string }; Returns: boolean };
      lesson_is_published: { Args: { p_lesson: string }; Returns: boolean };
      lesson_missing_parts: { Args: { p_lesson: string }; Returns: string[] };
      lesson_mistakes_ok: { Args: { p: Json }; Returns: boolean };
      lesson_open_to: { Args: { lesson: string; shown: boolean; user: string }; Returns: boolean };
      lesson_progress_of_kids: {
        Args: { p_kids: string[]; p_subject?: string };
        Returns: {
          best_exam_pct: number | null;
          best_quiz_pct: number | null;
          completable: boolean | null;
          completed_at: string | null;
          exam_attempts_used: number | null;
          exam_max_attempts: number | null;
          kid_id: string;
          kind: string;
          last_activity_at: string | null;
          last_position_s: number | null;
          lesson_id: string;
          lesson_position: number;
          lesson_title: string;
          quiz_attempts_submitted: number | null;
          section_id: string;
          section_position: number;
          status: string | null;
          subject_id: string;
          subject_position: number;
          watched_pct: number | null;
        }[];
        SetofOptions: {
          from: '*';
          to: 'v_lesson_progress';
          isOneToOne: false;
          isSetofReturn: true;
        };
      };
      lessons_of_questions: {
        Args: { p_questions: string[] };
        Returns: {
          lesson_id: string;
          question_id: string;
          title: string;
        }[];
      };
      listed_section_ids: { Args: Record<PropertyKey, never>; Returns: string[] };
      live_exam_section_ids: { Args: Record<PropertyKey, never>; Returns: string[] };
      live_lesson_ids: { Args: Record<PropertyKey, never>; Returns: string[] };
      live_section_ids: { Args: Record<PropertyKey, never>; Returns: string[] };
      mark_notifications_read: { Args: { p_ids?: string[] }; Returns: number };
      may_have_kids: {
        Args: { p_role: Database['public']['Enums']['app_role'] };
        Returns: boolean;
      };
      missing_parts: {
        Args: {
          l: Omit<
            Database['public']['Tables']['lessons']['Row'],
            Database['public']['Tables']['lessons']['ComputedFields']
          >;
        };
        Returns: string[];
      };
      my_access: {
        Args: Record<PropertyKey, never>;
        Returns: {
          has_second_step: boolean;
          replaced: boolean;
          role: Database['public']['Enums']['app_role'];
          second_step_required: boolean;
          strong: boolean;
        }[];
      };
      my_daily_challenge: { Args: Record<PropertyKey, never>; Returns: Json };
      my_notification_prefs: {
        Args: Record<PropertyKey, never>;
        Returns: {
          push: boolean;
          weekly_email: boolean;
        }[];
      };
      my_notifications: {
        Args: { p_before?: string; p_kinds?: string[]; p_limit?: number };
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
      my_open_assessment_ids: { Args: Record<PropertyKey, never>; Returns: string[] };
      my_placement: {
        Args: Record<PropertyKey, never>;
        Returns: {
          book: string;
          is_correct: boolean;
          section_id: string;
          section_position: number;
          section_title: string;
        }[];
      };
      my_session_replaced: { Args: Record<PropertyKey, never>; Returns: boolean };
      note_account_change: {
        Args: { p_data?: Json; p_kind: string; p_user: string };
        Returns: undefined;
      };
      notification_audience: {
        Args: { p_entity: string; p_kind: string };
        Returns: {
          kid_first_name: string;
          kid_id: string;
          recipient: string;
          user_id: string;
        }[];
      };
      notification_audience_list: { Args: { p_entity: string; p_kind: string }; Returns: Json };
      open_mistakes: {
        Args: { p_kid: string };
        Returns: {
          attempt_id: string;
          in_exam: boolean;
          lesson_id: string;
          lesson_open: boolean;
          marks: number;
          missed_at: string;
          practised_at: string;
          question_id: string;
        }[];
      };
      pack_assessment_items: {
        Args: { p_kind: string; p_pack: Json; p_refs: Json };
        Returns: Json;
      };
      panel_access: {
        Args: { p_touch?: boolean };
        Returns: {
          has_second_step: boolean;
          idle_expired: boolean;
          idle_limit_s: number;
          replaced: boolean;
          role: Database['public']['Enums']['app_role'];
          second_step_required: boolean;
          strong: boolean;
        }[];
      };
      panel_idle_limit: { Args: Record<PropertyKey, never>; Returns: string };
      parent_second_step: { Args: Record<PropertyKey, never>; Returns: boolean };
      parent_session_proven: { Args: { p_parent: string; p_session: string }; Returns: boolean };
      points_left: { Args: { p_kid: string }; Returns: number };
      prune_old_rows: { Args: Record<PropertyKey, never>; Returns: Json };
      prune_second_steps: { Args: Record<PropertyKey, never>; Returns: undefined };
      publish_content_lesson: { Args: { p_lesson_id: string }; Returns: string };
      publish_unit_test: { Args: { p_assessment_id: string }; Returns: number };
      purge_auth_audit: { Args: { p_users: string[] }; Returns: number };
      questions_met: {
        Args: { p_assessment: string; p_kid: string };
        Returns: {
          met_at: string;
          question_id: string;
        }[];
      };
      raise_notification_event: { Args: { p_entity: string; p_kind: string }; Returns: undefined };
      rate_limit_count: { Args: { p_key: string; p_window_s: number }; Returns: number };
      recompute_family_access: { Args: { parent: string }; Returns: number };
      record_answers: {
        Args: {
          p_answers: Json;
          p_at?: string;
          p_attempt: string;
          p_close?: Database['public']['Enums']['attempt_status'];
          p_void?: string[];
        };
        Returns: {
          assessment_id: string;
          deadline_at: string | null;
          id: string;
          kid_id: string;
          max_score: number | null;
          question_ids: string[] | null;
          score: number | null;
          started_at: string;
          status: Database['public']['Enums']['attempt_status'];
          submitted_at: string | null;
        };
        SetofOptions: {
          from: '*';
          to: 'attempts';
          isOneToOne: true;
          isSetofReturn: false;
        };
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
        Returns: {
          completed_at: string | null;
          kid_id: string;
          last_position_s: number;
          lesson_id: string;
          updated_at: string;
          watched_pct: number;
          watched_ranges: unknown;
          watched_s: number;
        };
        SetofOptions: {
          from: '*';
          to: 'lesson_progress';
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      record_new_kid: {
        Args: { p_by: string; p_kid: string; p_school_year: number; p_version: string };
        Returns: undefined;
      };
      register_push_token: {
        Args: { p_platform: Database['public']['Enums']['push_platform']; p_token: string };
        Returns: undefined;
      };
      release_rate_limit: { Args: { p_key: string; p_window_s: number }; Returns: undefined };
      remember_family_trials: { Args: { p_memory: string[]; p_parent: string }; Returns: number };
      remove_gift: { Args: { p_kid: string; p_streak?: boolean }; Returns: undefined };
      remove_second_step: { Args: { p_method: string; p_user: string }; Returns: boolean };
      reorder_content: {
        Args: { p_ids: string[]; p_kind: string; p_parent?: string };
        Returns: number;
      };
      require_admin: { Args: Record<PropertyKey, never>; Returns: undefined };
      reset_second_step: { Args: { p_admin: string; p_user: string }; Returns: string[] };
      restore_content_lesson: { Args: { p_lesson_id: string }; Returns: boolean };
      restore_email_code: {
        Args: { p_address: string; p_code_hash: string; p_try?: string };
        Returns: boolean;
      };
      restore_kid_code: { Args: { p_code: string }; Returns: undefined };
      restore_unit_test: { Args: { p_assessment_id: string }; Returns: boolean };
      revoke_sessions: { Args: { p_keep?: string; p_user: string }; Returns: number };
      save_assessment: {
        Args: {
          p_assessment: Json;
          p_expected_updated_at?: string;
          p_id?: string;
          p_questions: Json;
        };
        Returns: Json;
      };
      save_email_code: {
        Args: { p_address: string; p_code_hash: string; p_expires_at: string };
        Returns: boolean;
      };
      save_exam_draft: {
        Args: { p_answers: Json; p_at: string; p_attempt: string };
        Returns: boolean;
      };
      save_lab_progress: {
        Args: { p_done: number; p_slug: string; p_tasks?: string; p_total: number };
        Returns: undefined;
      };
      save_pack_assessments: {
        Args: { p_lesson: string; p_pack: Json; p_refs: Json };
        Returns: undefined;
      };
      save_pack_questions: { Args: { p_pack: Json; p_refs: Json }; Returns: Json };
      save_question: {
        Args: {
          p_answer_key: Json;
          p_expected_updated_at?: string;
          p_id?: string;
          p_question: Json;
          p_solution_md: string;
        };
        Returns: Json;
      };
      save_watch: {
        Args: {
          p_kid: string;
          p_lesson: string;
          p_position_s: number;
          p_ranges: Json;
          p_rate: number;
          p_slack_s: number;
        };
        Returns: Json;
      };
      score_attempt: {
        Args: {
          p_at?: string;
          p_attempt: string;
          p_close?: Database['public']['Enums']['attempt_status'];
          p_void?: string[];
        };
        Returns: {
          assessment_id: string;
          deadline_at: string | null;
          id: string;
          kid_id: string;
          max_score: number | null;
          question_ids: string[] | null;
          score: number | null;
          started_at: string;
          status: Database['public']['Enums']['attempt_status'];
          submitted_at: string | null;
        };
        SetofOptions: {
          from: '*';
          to: 'attempts';
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      second_step_locked: { Args: { p_method: string; p_user: string }; Returns: boolean };
      second_step_try: {
        Args: { p_method: string; p_user: string; p_valid: boolean };
        Returns: string;
      };
      section_exam_is_live: { Args: { p_section: string }; Returns: boolean };
      section_is_free: { Args: { p_section: string }; Returns: boolean };
      section_is_live: { Args: { section: string }; Returns: boolean };
      section_is_published: { Args: { p_section: string }; Returns: boolean };
      section_lesson_ids: { Args: { p_section: string }; Returns: string[] };
      section_open_to: {
        Args: { section: string; shown: boolean; user: string };
        Returns: boolean;
      };
      session_proved_email: { Args: { p_session: string; p_user: string }; Returns: boolean };
      session_strength: { Args: { p_session: string; p_user: string }; Returns: string };
      set_exam_plan: { Args: { p_book: string; p_date: string }; Returns: undefined };
      set_gift: { Args: { p_kid: string; p_points: number; p_title: string }; Returns: undefined };
      set_notification_prefs: {
        Args: { p_push?: boolean; p_weekly_email?: boolean };
        Returns: {
          push: boolean;
          weekly_email: boolean;
        }[];
      };
      set_recap_covers: { Args: { p_lessons: string[]; p_recap: string }; Returns: number };
      set_streak_gift: {
        Args: { p_days: number; p_kid: string; p_title: string };
        Returns: undefined;
      };
      set_study_reminder: {
        Args: { p_days: number[]; p_kid: string; p_minute: number };
        Returns: undefined;
      };
      set_unit_test_lessons: { Args: { p_lessons: Json; p_unit_key: string }; Returns: undefined };
      set_weekly_goal: { Args: { p_goal: number }; Returns: number };
      setting_int: {
        Args: { p_default: number; p_key: string; p_max: number; p_min: number };
        Returns: number;
      };
      storage_cleanup_batch: {
        Args: { p_limit?: number };
        Returns: {
          bucket: string;
          path: string;
        }[];
      };
      storage_cleanup_done: { Args: { p_buckets: string[]; p_paths: string[] }; Returns: number };
      storage_cleanup_failed: { Args: { p_buckets: string[]; p_paths: string[] }; Returns: number };
      storage_path_in_use: { Args: { p_bucket: string; p_path: string }; Returns: boolean };
      streak_to: { Args: { p_kid: string; p_last: string }; Returns: number };
      streak_with_today: { Args: { p_kid: string }; Returns: number };
      strong_session: { Args: Record<PropertyKey, never>; Returns: boolean };
      study_days_of: {
        Args: { p_kid: string; p_zone: string };
        Returns: {
          day: string;
        }[];
      };
      study_zone: { Args: Record<PropertyKey, never>; Returns: string };
      subject_progress_of_kids: {
        Args: { p_kids: string[] };
        Returns: {
          avg_best_exam_pct: number;
          completed_pct: number;
          kid_id: string;
          last_activity_at: string;
          lessons_completed: number;
          lessons_total: number;
          subject_id: string;
          subject_position: number;
          subject_slug: string;
          subject_title: string;
        }[];
      };
      sync_lesson_pack: {
        Args: { p_lesson_id: string; p_pack: Json; p_refs: Json };
        Returns: Json;
      };
      sync_unit_test: {
        Args: {
          p_items: Json;
          p_section_id: string;
          p_test: Json;
          p_test_hash: string;
          p_unit_key: string;
        };
        Returns: Json;
      };
      teachers_on: { Args: Record<PropertyKey, never>; Returns: boolean };
      teaches_class: { Args: { class: string }; Returns: boolean };
      teaches_kid: { Args: { kid: string }; Returns: boolean };
      try_email_code: {
        Args: { p_address: string; p_code_hash: string; p_try?: string };
        Returns: {
          just_locked: boolean;
          locked_for_s: number;
          result: string;
        }[];
      };
      unread_notification_count: { Args: { p_kinds?: string[] }; Returns: number };
      unregister_push_token: { Args: { p_token: string }; Returns: boolean };
      use_kid_code: { Args: { p_code: string; p_kid: string }; Returns: boolean };
      use_totp_step: { Args: { p_step: number; p_user: string }; Returns: boolean };
      video_upload_waits: { Args: Record<PropertyKey, never>; Returns: boolean };
      visible_kid_ids: { Args: Record<PropertyKey, never>; Returns: string[] };
      web_billing_apply: {
        Args: { p_environment: string; p_event_id: string; p_provider: string; p_txn: Json };
        Returns: string;
      };
      web_billing_failed: { Args: { p_provider: string; p_txn: Json }; Returns: string };
      web_billing_interval: { Args: { p_plan: string }; Returns: string };
      web_billing_paid_intent: {
        Args: { p_environment: string; p_provider: string; p_txn: Json };
        Returns: string;
      };
      web_billing_refunded: {
        Args: { p_parent: string; p_provider: string; p_txn: Json };
        Returns: string;
      };
      web_billing_renewed: { Args: { p_provider: string; p_txn: Json }; Returns: string };
      web_billing_schedule: {
        Args: { p_action: string; p_parent: string; p_plan: string; p_subscription: string };
        Returns: string;
      };
      weekly_kid_summary: {
        Args: { p_kids: string[]; p_since: string; p_until: string };
        Returns: {
          avg_grade_pct: number;
          exam_pcts_week: number[];
          kid_id: string;
          lessons_completed: number;
          lessons_completed_week: number;
          lessons_total: number;
        }[];
      };
      weekly_report_candidates: {
        Args: { p_limit?: number; p_week: string };
        Returns: {
          parent_id: string;
        }[];
      };
      withdraw_content_lesson: {
        Args: { p_lesson_id: string; p_on: string; p_reason: string };
        Returns: boolean;
      };
      withdraw_unit_test: {
        Args: { p_assessment_id: string; p_on: string; p_reason: string };
        Returns: boolean;
      };
      withdrawn_lesson_ids: { Args: Record<PropertyKey, never>; Returns: string[] };
      year_allows_lesson: { Args: { lesson: string; user: string }; Returns: boolean };
      year_allows_section: { Args: { section: string; user: string }; Returns: boolean };
      year_allows_subject: { Args: { subject: string; user: string }; Returns: boolean };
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
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
