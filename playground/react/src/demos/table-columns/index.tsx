import { useState } from 'react'
import { Table, Typography, Space, Flex, Radio } from 'antd'
import { tableColumnsTransformer, setGlobalConfig } from '@monorepo-setup/pkg-react-ui'
import { scenarios } from './scenarios/index'
import { generateDataSource, type DemoDataSource } from './dataGenerator'

// 设置全局默认配置 - 多种方式
setGlobalConfig({
  // 方式1: 精细化配置（推荐）
  nullText: '🔴 无数据',
  undefinedText: '🟡 字段缺失',
  emptyText: '⚪ 未填写',

  // 方式2: 统一配置 null/undefined
  // nillText: '❗️空值',

  // 方式3: 统一配置所有空值
  // allEmptyText: '--',
})

export default function TableDemo() {
  const [activeScenario, setActiveScenario] = useState<(typeof scenarios)[number]['key']>('user')
  const [dataSource] = useState<DemoDataSource[]>(() => generateDataSource(100))

  const currentScenario = scenarios.find(s => s.key === activeScenario)
  const handleChangeScenario = (key: (typeof scenarios)[number]['key']) => {
    setActiveScenario(key)
  }

  return (
    <div style={{ padding: 24 }}>
      <Flex vertical>
        <Typography.Title level={4}>表格列配置场景演示</Typography.Title>

        <Typography.Paragraph>
          <Space>
            <Typography.Text>切换场景:</Typography.Text>
            <Radio.Group
              optionType='button'
              value={activeScenario}
              onChange={e => handleChangeScenario(e.target.value)}
              options={scenarios.map(s => ({
                label: s.label,
                value: s.key,
              }))}
            />
          </Space>
        </Typography.Paragraph>
      </Flex>

      {!currentScenario?.columnsPlus ? (
        '场景配置不存在'
      ) : (
        <Table<DemoDataSource>
          style={{ minWidth: 0, flex: 1 }}
          rowKey='id'
          bordered
          size='small'
          scroll={{ x: 'max-content', y: 490 }}
          dataSource={dataSource}
          columns={tableColumnsTransformer(currentScenario.columnsPlus)}
        />
      )}
    </div>
  )
}
