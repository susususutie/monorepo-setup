## 模块依赖图

> 使用 Mermaid 描述 monorepo 各模块依赖关系。

### 顶层架构概览

```mermaid
graph TD
    %% 定义包节点
    pkgUtils["@monorepo-setup/pkg-utils<br/>工具函数库"]
    pkgReactUI["@monorepo-setup/pkg-react-ui<br/>React UI组件库"]
    pkgVueUI["@monorepo-setup/pkg-vue-ui<br/>Vue UI组件库"]

    %% 定义Playground应用节点
    appReact["playground/react<br/>React示例应用"]
    appVue["playground/vue<br/>Vue示例应用"]

    %% 定义外部依赖
    extReact["react"]
    extReactDOM["react-dom"]
    extVue["vue"]
    extAntd["antd"]
    extAntdStyle["antd-style"]

    %% 依赖关系
    pkgReactUI --> extReact
    pkgReactUI --> extReactDOM
    pkgReactUI --> extAntd
    pkgReactUI --> extAntdStyle

    pkgVueUI --> extVue

    appReact --> pkgReactUI
    appReact --> pkgUtils

    appVue --> pkgVueUI
    appVue --> pkgUtils
```

### pkg-utils 模块结构

```mermaid
graph TD
    %% 主入口
    index["index.ts<br/>统一导出"]

    %% 核心模块
    subgraph coreModules["核心模块"]
        mathMod["math.ts<br/>数学运算"]
        stringMod["string.ts<br/>字符串处理"]
        arrayMod["array.ts<br/>数组操作"]
        objectMod["object.ts<br/>对象工具"]
        dateMod["date.ts<br/>日期处理"]
        asyncMod["async.ts<br/>异步工具"]
    end

    %% 工具模块
    subgraph utilsModules["工具模块"]
        validatorMod["validator.ts<br/>数据验证"]
        cacheMod["cache.ts<br/>缓存管理"]
        eventMod["event.ts<br/>事件系统"]
        errorMod["error.ts<br/>错误处理"]
    end

    %% 基础定义
    subgraph definitions["类型定义"]
        typesDef["types.ts<br/>类型定义"]
        constDef["constants.ts<br/>常量定义"]
    end

    %% 导出关系
    index --> mathMod
    index --> stringMod
    index --> arrayMod
    index --> objectMod
    index --> dateMod
    index --> asyncMod
    index --> validatorMod
    index --> cacheMod
    index --> eventMod
    index --> errorMod
    index --> typesDef
    index --> constDef
```

### pkg-utils 测试覆盖

```mermaid
graph TD
    %% 测试文件与对应模块的关系
    subgraph testCoverage["测试覆盖"]
        testMath["math.test.ts"]
        testString["string.test.ts"]
        testArray["array.test.ts"]
        testCache["cache.test.ts"]
        testTreeShaking["tree-shaking.test.ts"]
    end

    subgraph modules["被测模块"]
        modMath["math.ts"]
        modString["string.ts"]
        modArray["array.ts"]
        modCache["cache.ts"]
        modIndex["index.ts"]
    end

    %% 测试指向被测模块
    testMath --> modMath
    testString --> modString
    testArray --> modArray
    testCache --> modCache
    testTreeShaking --> modIndex
```

### pkg-react-ui 组件架构

```mermaid
graph TD
    %% 组件库入口
    reactIndex["index.ts<br/>组件库入口"]

    %% 组件
    subgraph components["React组件"]
        demoComp["Demo.tsx<br/>演示组件"]
    end

    %% 样式方案
    subgraph styling["样式方案"]
        antdStyle["antd-style<br/>CSS-in-JS"]
    end

    %% 外部依赖
    subgraph reactDeps["React生态"]
        reactLib["react"]
        reactDomLib["react-dom"]
        antdLib["antd"]
        antdIcons["@ant-design/icons"]
    end

    %% 依赖关系
    reactIndex --> demoComp
    demoComp --> antdLib
    demoComp --> antdStyle
    demoComp --> antdIcons
    demoComp --> reactLib
    demoComp --> reactDomLib
```

### pkg-vue-ui 组件架构

```mermaid
graph TD
    %% 组件库入口
    vueIndex["index.ts<br/>组件库入口"]

    %% 组件
    subgraph vueComponents["Vue组件"]
        btnComp["Button.vue<br/>按钮组件"]
        cardComp["Card.vue<br/>卡片组件"]
    end

    %% 构建输出
    subgraph buildOutput["构建产物"]
        distIndex["dist/index.js"]
        distButton["dist/button.js"]
        distCard["dist/card.js"]
    end

    %% 外部依赖
    vueLib["vue"]

    %% 关系
    vueIndex --> btnComp
    vueIndex --> cardComp

    btnComp --> vueLib
    cardComp --> vueLib

    %% 构建映射
    distIndex --> distButton
    distIndex --> distCard
```

### Playground 应用结构

```mermaid
graph TD
    %% React Playground
    subgraph reactApp["React Playground"]
        reactMain["main.tsx<br/>应用入口"]
        reactAppFile["App.tsx<br/>主应用"]
        reactDemos["demos/<br/>示例代码"]
    end

    %% Vue Playground
    subgraph vueApp["Vue Playground"]
        vueMain["main.ts<br/>应用入口"]
        vueAppFile["App.vue<br/>主应用"]
        vueDemos["components/<br/>示例组件"]
    end

    %% 共享配置
    sharedConfig["vite.config.ts<br/>共享配置"]

    %% 关系
    reactMain --> reactAppFile
    reactAppFile --> reactDemos

    vueMain --> vueAppFile
    vueAppFile --> vueDemos

    reactApp --> sharedConfig
    vueApp --> sharedConfig
```
