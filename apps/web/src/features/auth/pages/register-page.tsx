import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Alert, App as AntdApp, Button, Form, Input, Typography } from 'antd';
import { Building2, Lock, Mail, User } from 'lucide-react';
import { registerSchema, type RegisterInput } from '@devpulse/shared-validation';
import { AuthLayout } from '../../../layouts/auth-layout';
import { extractApiErrorMessage } from '../../../lib/api-client';
import { useAuth } from '../hooks/auth-context';

const { Text } = Typography;

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const { message } = AntdApp.useApp();
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleFinish = async (values: RegisterInput) => {
    setErrorMsg(null);
    const cleaned: RegisterInput = {
      ...values,
      workspaceName: values.workspaceName?.trim() || undefined,
    };
    const parsed = registerSchema.safeParse(cleaned);
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message ?? 'Dữ liệu không hợp lệ');
      return;
    }

    setSubmitting(true);
    try {
      await register(parsed.data);
      void message.success('Tạo tài khoản và Workspace thành công!');
      navigate('/dashboard', { replace: true });
    } catch (error) {
      setErrorMsg(extractApiErrorMessage(error, 'Đăng ký thất bại'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Tạo tài khoản DevPulse"
      subtitle="Khởi tạo Workspace giám sát đầu tiên trong 30 giây"
    >
      {errorMsg && (
        <Alert
          type="error"
          showIcon
          message={errorMsg}
          style={{ marginBottom: 16 }}
        />
      )}

      <Form<RegisterInput>
        layout="vertical"
        onFinish={(vals) => void handleFinish(vals)}
        requiredMark={false}
      >
        <Form.Item
          label="Họ và tên"
          name="fullName"
          rules={[
            { required: true, message: 'Vui lòng nhập họ tên' },
            { min: 2, message: 'Họ tên tối thiểu 2 ký tự' },
          ]}
        >
          <Input
            size="large"
            prefix={<User size={16} color="#94a3b8" />}
            placeholder="Nguyễn Văn A"
            autoComplete="name"
          />
        </Form.Item>

        <Form.Item
          label="Email"
          name="email"
          rules={[
            { required: true, message: 'Vui lòng nhập email' },
            { type: 'email', message: 'Email không hợp lệ' },
          ]}
        >
          <Input
            size="large"
            prefix={<Mail size={16} color="#94a3b8" />}
            placeholder="you@company.com"
            autoComplete="email"
          />
        </Form.Item>

        <Form.Item
          label="Mật khẩu"
          name="password"
          rules={[
            { required: true, message: 'Vui lòng nhập mật khẩu' },
            { min: 8, message: 'Mật khẩu tối thiểu 8 ký tự' },
          ]}
        >
          <Input.Password
            size="large"
            prefix={<Lock size={16} color="#94a3b8" />}
            placeholder="Tối thiểu 8 ký tự"
            autoComplete="new-password"
          />
        </Form.Item>

        <Form.Item
          label="Tên Workspace đầu tiên (tùy chọn)"
          name="workspaceName"
        >
          <Input
            size="large"
            prefix={<Building2 size={16} color="#94a3b8" />}
            placeholder="Ví dụ: Smart HACCP Team"
          />
        </Form.Item>

        <Button
          type="primary"
          htmlType="submit"
          size="large"
          block
          loading={submitting}
          style={{ marginTop: 8 }}
        >
          Đăng ký & vào Dashboard
        </Button>
      </Form>

      <div style={{ marginTop: 20, textAlign: 'center' }}>
        <Text type="secondary">
          Đã có tài khoản? <Link to="/login">Đăng nhập</Link>
        </Text>
      </div>
    </AuthLayout>
  );
}
