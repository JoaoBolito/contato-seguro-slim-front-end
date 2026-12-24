import { Menu as AntdMenu, type MenuProps, theme } from 'antd';
import AntdSider from 'antd/es/layout/Sider';

import type { RenderSiderProps } from './Root';

type SiderProps = RenderSiderProps & Pick<MenuProps, 'items' | 'selectedKeys'>;

export function Sider({ collapsed, onCollapse, items, selectedKeys }: SiderProps) {
    const { token } = theme.useToken();

    return (
        <AntdSider
            width={200}
            breakpoint="lg"
            collapsedWidth={60}
            collapsible
            collapsed={collapsed}
            onCollapse={onCollapse}
            style={{ background: token.colorBgContainer }}
        >
            <AntdMenu
                mode="inline"
                theme="dark"
                items={items}
                selectedKeys={selectedKeys}
                style={{ height: '100%', borderRight: 0 }}
            />
        </AntdSider>
    );
}
