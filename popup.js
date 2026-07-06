// 默认剪藏模板（用于首次加载与恢复默认）
function getDefaultTemplate() {
    return '---\n' +
        '\n' +
        '- ${title}${siteName ? " - " + siteName : ""}\n' +
        '- [${urlDecoded}](${url}) \n' +
        '${excerpt ? "- " + excerpt : ""}\n' +
        '- ${date} ${time}\n' +
        '\n' +
        '---\n' +
        '\n' +
        '${content}';
}

document.addEventListener('DOMContentLoaded', () => {
    const ipElement = document.getElementById('ip')
    const tokenElement = document.getElementById('token')
    const showTipElement = document.getElementById('showTip')
    const tagsElement = document.getElementById('tags')
    const assetsElement = document.getElementById('assets')
    const dirsFirstElement = document.getElementById('dirsFirst')
    const expOpenAfterClipElement = document.getElementById('expOpenAfterClip')
    const expElement = document.getElementById('exp')
    const expGroupElement = document.getElementById('expGroup')
    const expSpanElement = document.getElementById('expSpan')
    const expBoldElement = document.getElementById('expBold')
    const expItalicElement = document.getElementById('expItalic')
    const expUnderlineElement = document.getElementById('expUnderline')
    const expRemoveImgLinkElement = document.getElementById('expRemoveImgLink')
    const expListDocTreeElement = document.getElementById('expListDocTree')
    const expSvgToImgElement = document.getElementById('expSvgToImg')
    const languageElement = document.getElementById('language')

    // 新增下拉菜单元素
    const savePathDisplay = document.getElementById('savePathDisplay')
    const savePathInput = document.getElementById('savePathInput')
    const savePathOptions = document.getElementById('savePathOptions')
    const databaseDisplay = document.getElementById('databaseDisplay')
    const databaseInput = document.getElementById('databaseInput')
    const databaseOptions = document.getElementById('databaseOptions')

    ipElement.addEventListener('change', () => {
        let ip = ipElement.value;
        // 去掉结尾的斜杆 https://github.com/siyuan-note/siyuan/issues/11478
        for (let i = ip.length - 1; i >= 0; i--) {
            if ('/' === ip[i]) {
                ip = ip.substring(0, i)
            } else {
                break
            }
        }
        ipElement.value = ip

        chrome.storage.sync.set({
            ip: ipElement.value,
        })
    })
    tokenElement.addEventListener('change', () => {
        chrome.storage.sync.set({
            token: tokenElement.value,
        })
        updateSearch()
    })
    showTipElement.addEventListener('change', () => {
        chrome.storage.sync.set({
            showTip: showTipElement.checked,
        })
    })
    tagsElement.addEventListener('change', () => {
        tagsElement.value = tagsElement.value.replace(/#/g, '')
        chrome.storage.sync.set({
            tags: tagsElement.value,
        })
    })

    // 保存路径下拉菜单事件
    savePathDisplay.addEventListener('click', () => {
        const menu = document.getElementById('savePathMenu')
        const isOpen = menu.classList.contains('open')
        closeAllDropdowns()
        if (!isOpen) {
            menu.classList.add('open')
            savePathInput.focus()
        }
    })

    savePathInput.addEventListener('input', () => {
        chrome.storage.sync.set({
            searchKey: savePathInput.value,
        })
        updateSearch()
    })

    savePathOptions.addEventListener('click', (e) => {
        if (e.target.tagName === 'LI') {
            const notebook = e.target.getAttribute('data-notebook')
            const parentDoc = e.target.getAttribute('data-parent')
            const hPath = e.target.textContent

            savePathDisplay.textContent = hPath
            chrome.storage.sync.set({
                notebook: notebook,
                parentDoc: parentDoc,
                parentHPath: hPath,
            })
            document.getElementById('savePathMenu').classList.remove('open')
        }
    })

    // 数据库下拉菜单事件
    databaseDisplay.addEventListener('click', () => {
        const menu = document.getElementById('databaseMenu')
        const isOpen = menu.classList.contains('open')
        closeAllDropdowns()
        if (!isOpen) {
            menu.classList.add('open')
            databaseInput.focus()
        }
    })

    databaseInput.addEventListener('input', () => {
        chrome.storage.sync.set({
            searchDatabaseKey: databaseInput.value,
        })
        updateDatabaseSearch()
    })

    databaseOptions.addEventListener('click', (e) => {
        if (e.target.tagName === 'LI') {
            const dbID = e.target.getAttribute('data-id')
            const dbName = e.target.textContent
            databaseDisplay.textContent = dbName
            databaseDisplay.dataset.selectedId = dbID
            chrome.storage.sync.set({
                selectedDatabaseID: dbID,
                selectedDatabaseName: dbName,
            })
            document.getElementById('databaseMenu').classList.remove('open')
        }
    })

    // 收藏功能的数据库选择器
    const saveToAVDatabaseDisplay = document.getElementById('saveToAVDatabaseDisplay')
    const saveToAVDatabaseInput = document.getElementById('saveToAVDatabaseInput')
    const saveToAVDatabaseOptions = document.getElementById('saveToAVDatabaseOptions')

    saveToAVDatabaseDisplay.addEventListener('click', () => {
        const menu = document.getElementById('saveToAVDatabaseMenu')
        const isOpen = menu.classList.contains('open')
        closeAllDropdowns()
        if (!isOpen) {
            menu.classList.add('open')
            saveToAVDatabaseInput.focus()
        }
    })

    saveToAVDatabaseInput.addEventListener('input', () => {
        chrome.storage.sync.set({
            searchSaveToAVDatabaseKey: saveToAVDatabaseInput.value,
        })
        updateSaveToAVDatabaseSearch()
    })

    saveToAVDatabaseOptions.addEventListener('click', (e) => {
        if (e.target.tagName === 'LI') {
            const dbID = e.target.getAttribute('data-id')
            const dbName = e.target.textContent
            saveToAVDatabaseDisplay.textContent = dbName
            saveToAVDatabaseDisplay.dataset.selectedId = dbID
            chrome.storage.sync.set({
                selectedSaveToAVDatabaseID: dbID,
                selectedSaveToAVDatabaseName: dbName,
            })
            document.getElementById('saveToAVDatabaseMenu').classList.remove('open')
        }
    })

    // 点击其他地方关闭下拉菜单
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.custom-dropdown')) {
            closeAllDropdowns()
        }
    })

    // 添加模板配置按钮点击事件
    const templateConfigBtn = document.getElementById('templateConfig')
    if (templateConfigBtn) {
        templateConfigBtn.addEventListener('click', () => {
            // 打开模板配置弹窗
            const templateModal = document.getElementById('templateModal')
            if (templateModal) {
                // 打开时预填充当前模板（无则回退默认）
                const templateTextArea = document.getElementById('templateText')
                if (templateTextArea) {
                    chrome.storage.sync.get({
                        clipTemplate: getDefaultTemplate(),
                    }, (t) => {
                        templateTextArea.value = t.clipTemplate || getDefaultTemplate()
                    })
                }
                templateModal.style.display = 'block'
            }
        })
    }

    // 添加模板保存按钮事件
    const saveTemplateBtn = document.getElementById('saveTemplate')
    if (saveTemplateBtn) {
        saveTemplateBtn.addEventListener('click', () => {
            const templateText = document.getElementById('templateText').value
            chrome.storage.sync.set({
                clipTemplate: templateText,
            }, () => {
                const templateModal = document.getElementById('templateModal')
                if (templateModal) {
                    templateModal.style.display = 'none'

                    // 显示保存成功提示
                    const templateSavedMsg = document.getElementById('templateSavedMsg')
                    if (templateSavedMsg) {
                        templateSavedMsg.style.display = 'block'
                        setTimeout(() => {
                            templateSavedMsg.style.display = 'none'
                        }, 2000)
                    }
                }
            })
        })
    }

    // 添加模板恢复默认按钮事件
    const restoreTemplateBtn = document.getElementById('restoreTemplate')
    if (restoreTemplateBtn) {
        restoreTemplateBtn.addEventListener('click', () => {
            const templateTextArea = document.getElementById('templateText')
            const def = getDefaultTemplate()
            if (templateTextArea) templateTextArea.value = def
            chrome.storage.sync.set({clipTemplate: def}, () => {
                const templateSavedMsg = document.getElementById('templateSavedMsg')
                if (templateSavedMsg) {
                    templateSavedMsg.style.display = 'block'
                    setTimeout(() => {
                        templateSavedMsg.style.display = 'none'
                    }, 2000)
                }
            })
        })
    }

    // 添加模板取消按钮事件
    const cancelTemplateBtn = document.getElementById('cancelTemplate')
    if (cancelTemplateBtn) {
        cancelTemplateBtn.addEventListener('click', () => {
            const templateModal = document.getElementById('templateModal')
            if (templateModal) {
                templateModal.style.display = 'none'
            }
        })
    }

    // 添加关闭模板配置弹窗按钮事件
    const closeTemplateBtn = document.getElementById('closeTemplate')
    if (closeTemplateBtn) {
        closeTemplateBtn.addEventListener('click', () => {
            const templateModal = document.getElementById('templateModal')
            if (templateModal) {
                templateModal.style.display = 'none'
            }
        })
    }

    assetsElement.addEventListener('change', () => {
        chrome.storage.sync.set({
            assets: assetsElement.checked,
        })
    })
    dirsFirstElement.addEventListener('change', () => {
        chrome.storage.sync.set({
            dirsFirst: dirsFirstElement.checked,
        })
    })
    expOpenAfterClipElement.addEventListener('change', () => {
        chrome.storage.sync.set({
            expOpenAfterClip: expOpenAfterClipElement.checked,
        })
    })
    expSpanElement.addEventListener('change', () => {
        chrome.storage.sync.set({
            expSpan: expSpanElement.checked,
        })
    })
    expBoldElement.addEventListener('change', () => {
        chrome.storage.sync.set({
            expBold: expBoldElement.checked,
        })
    })
    expItalicElement.addEventListener('change', () => {
        chrome.storage.sync.set({
            expItalic: expItalicElement.checked,
        })
    })
    expUnderlineElement.addEventListener('change', () => {
        chrome.storage.sync.set({
            expUnderline: expUnderlineElement.checked,
        })
    })
    expRemoveImgLinkElement.addEventListener('change', () => {
        chrome.storage.sync.set({
            expRemoveImgLink: expRemoveImgLinkElement.checked,
        })
    })
    expListDocTreeElement.addEventListener('change', () => {
        chrome.storage.sync.set({
            expListDocTree: expListDocTreeElement.checked,
        })
    })
    expSvgToImgElement.addEventListener('change', () => {
        chrome.storage.sync.set({
            expSvgToImg: expSvgToImgElement.checked,
        })
    })
    expElement.addEventListener('change', function () {
        if (expElement.checked) {
            expGroupElement.style.display = 'block';
        } else {
            expGroupElement.style.display = 'none';
        }
    });
    languageElement.addEventListener('change', () => {
        const langCode = languageElement.value;
        console.log("langCode=" + langCode);

        siyuanLoadLanguageFile(langCode, (data) => {
            siyuanTranslateDOM(data);
        });
        chrome.storage.sync.set({
            langCode: langCode,
        })
    })

    const eyeElement = document.querySelector('.b3-icon')
    eyeElement.addEventListener('click', () => {
        if (tokenElement.getAttribute("type") === "password") {
            tokenElement.setAttribute("type", "text")
            eyeElement.innerHTML = '<path d="M21.418 17.655l-1.6-1.6q0.945-2.582-0.982-4.291t-4.182-0.873l-1.6-1.6q0.618-0.4 1.382-0.582t1.564-0.182q2.582 0 4.382 1.8t1.8 4.382q0 0.8-0.2 1.582t-0.564 1.364zM26.109 22.346l-1.455-1.455q1.782-1.309 3.109-2.927t1.945-3.255q-1.818-4.036-5.455-6.382t-7.891-2.345q-1.527 0-3.127 0.291t-2.509 0.691l-1.673-1.709q1.273-0.582 3.255-1.018t3.873-0.436q5.2 0 9.509 2.964t6.309 7.945q-0.945 2.327-2.436 4.255t-3.455 3.382zM28.218 30.564l-6.109-6q-1.273 0.509-2.873 0.782t-3.236 0.273q-5.309 0-9.636-2.964t-6.364-7.945q0.727-1.891 2.018-3.691t3.145-3.436l-4.582-4.582 1.527-1.564 27.527 27.527zM6.655 9.109q-1.345 0.982-2.6 2.582t-1.8 3.018q1.855 4.036 5.582 6.382t8.455 2.345q1.2 0 2.364-0.145t1.745-0.436l-2.327-2.327q-0.4 0.182-0.982 0.273t-1.091 0.091q-2.545 0-4.364-1.782t-1.818-4.4q0-0.545 0.091-1.091t0.273-0.982z"></path>'
        } else {
            tokenElement.setAttribute("type", "password")
            eyeElement.innerHTML = '<path d="M16 22.182q2.582 0 4.382-1.8t1.8-4.382-1.8-4.382-4.382-1.8-4.382 1.8-1.8 4.382 1.8 4.382 4.382 1.8zM16 20.073q-1.709 0-2.891-1.182t-1.182-2.891 1.182-2.891 2.891-1.182 2.891 1.182 1.182 2.891-1.182 2.891-2.891 1.182zM16 26.909q-5.309 0-9.6-3.018t-6.4-7.891q2.109-4.873 6.4-7.891t9.6-3.018 9.6 3.018 6.4 7.891q-2.109 4.873-6.4 7.891t-9.6 3.018zM16 24.727q4.4 0 8.091-2.382t5.618-6.345q-1.927-3.964-5.618-6.345t-8.091-2.382-8.091 2.382-5.655 6.345q1.964 3.964 5.655 6.345t8.091 2.382z"></path>'
        }
    })

    const sendElement = document.getElementById('send')
    sendElement.addEventListener('click', () => {
        chrome.tabs.query({currentWindow: true, active: true}, function (tabs) {
            if (tabs && tabs[0]) {
                chrome.tabs.sendMessage(tabs[0].id, {func: "siyuanGetReadability", tabId: tabs[0].id}).catch(() => {
                    document.getElementById('log').textContent = '请先刷新网页再试'
                });
            }
        });
    })

    chrome.storage.sync.get({
        langCode: siyuanGetDefaultLangCode(),
        ip: 'http://127.0.0.1:6806',
        showTip: true,
        token: '',
        searchKey: '',
        notebook: '',
        parentDoc: '',
        parentHPath: '',
        tags: '',
        searchDatabaseKey: '',
        selectedDatabaseID: '',
        selectedDatabaseName: '',
        searchSaveToAVDatabaseKey: '',
        selectedSaveToAVDatabaseID: '',
        selectedSaveToAVDatabaseName: '',
        assets: true,
        dirsFirst: true,
        expOpenAfterClip: false,
        expSpan: false,
        expBold: false,
        expItalic: false,
        expUnderline: false,
        expRemoveImgLink: false,
        expListDocTree: false,
        expSvgToImg: false,
        clipTemplate: getDefaultTemplate(),
    }, async function (items) {
        siyuanLoadLanguageFile(items.langCode, (data) => {
            siyuanTranslateDOM(data); // 在这里使用加载的i18n数据
            languageElement.value = items.langCode;

            // 更新模板文本框的值
            const templateText = document.getElementById('templateText')
            if (templateText) {
                templateText.value = items.clipTemplate

                // 添加模板变量帮助提示
                const templateHelp = document.getElementById('templateHelp')
                if (templateHelp) {
                    templateHelp.innerHTML = data.template_help ? data.template_help.message : ''
                }
            }
        });
        ipElement.value = items.ip || 'http://127.0.0.1:6806'
        tokenElement.value = items.token || ''
        showTipElement.checked = items.showTip
        savePathInput.value = items.searchKey || ''
        savePathDisplay.dataset.notebook = items.notebook
        savePathDisplay.dataset.parent = items.parentDoc
        savePathDisplay.dataset.parenthpath = items.parentHPath
        if (items.parentHPath) {
            savePathDisplay.textContent = items.parentHPath
        }
        tagsElement.value = items.tags || ''
        assetsElement.checked = items.assets
        dirsFirstElement.checked = items.dirsFirst
        databaseInput.value = items.searchDatabaseKey || ''
        databaseDisplay.dataset.selectedId = items.selectedDatabaseID
        if (items.selectedDatabaseName) {
            databaseDisplay.textContent = items.selectedDatabaseName
        } else {
            databaseDisplay.textContent = chrome.i18n.getMessage('database_none') || 'None'
        }

        // 初始化收藏数据库选择器
        const saveToAVDatabaseInput = document.getElementById('saveToAVDatabaseInput')
        const saveToAVDatabaseDisplay = document.getElementById('saveToAVDatabaseDisplay')
        saveToAVDatabaseInput.value = items.searchSaveToAVDatabaseKey || ''
        saveToAVDatabaseDisplay.dataset.selectedId = items.selectedSaveToAVDatabaseID
        if (items.selectedSaveToAVDatabaseName) {
            saveToAVDatabaseDisplay.textContent = items.selectedSaveToAVDatabaseName
        } else {
            saveToAVDatabaseDisplay.textContent = '无'
        }
        updateSaveToAVDatabaseSearch()

        expOpenAfterClipElement.checked = items.expOpenAfterClip
        expSpanElement.checked = items.expSpan
        expBoldElement.checked = items.expBold
        expItalicElement.checked = items.expItalic
        expUnderlineElement.checked = items.expUnderline
        expRemoveImgLinkElement.checked = items.expRemoveImgLink
        expListDocTreeElement.checked = items.expListDocTree
        expSvgToImgElement.checked = items.expSvgToImg
        updateSearch()
        updateDatabaseSearch()
    })
})

const querySql = async (sql) => {
    const ipElement = document.getElementById('ip')
    const tokenElement = document.getElementById('token')
    let base = (ipElement.value || '').trim()
    if (!base) base = 'http://127.0.0.1:6806'
    if (!/^https?:\/\//i.test(base)) base = 'http://' + base
    while (base.endsWith('/')) base = base.slice(0, -1)
    try {
        const response = await fetch(base + '/api/query/sql', {
            method: 'POST',
            headers: {
                'Authorization': 'Token ' + tokenElement.value,
                'Content-Type': 'application/json; charset=UTF-8',
            },
            body: JSON.stringify({"stmt": sql || ''})
        })
        if (response.status === 401 || response.status === 403) {
            const msg = chrome.i18n.getMessage('tip_token_invalid') || 'Invalid API token'
            document.getElementById('log').innerHTML = msg
            return []
        }
        if (response.status !== 200) {
            const msg = chrome.i18n.getMessage('tip_siyuan_kernel_unavailable') || 'Please start SiYuan and ensure network connectivity before trying again'
            document.getElementById('log').innerHTML = msg
            return []
        }
        document.getElementById('log').innerHTML = ''
        let data
        try {
            data = await response.json()
        } catch (e) {
            const msg = chrome.i18n.getMessage('tip_siyuan_kernel_unavailable') || 'Please start SiYuan and ensure network connectivity before trying again'
            document.getElementById('log').innerHTML = msg
            return []
        }
        if (!data || data.code !== 0 || !Array.isArray(data.data)) {
            return []
        }
        return data.data
    } catch (e) {
        const msg = chrome.i18n.getMessage('tip_siyuan_kernel_unavailable') || 'Please start SiYuan and ensure network connectivity before trying again'
        document.getElementById('log').innerHTML = msg
        return [];
    }
}

const getSubDocNumByPaths = async (paths) => {
    const normalizedPaths = paths.map(p => p.startsWith('/') ? p : '/' + p);
    const caseFields = normalizedPaths.map(p =>
        `SUM(CASE WHEN path LIKE '${p.replace(/'/g, "''")}%' THEN 1 ELSE 0 END) AS '${p}.sy'`
    ).join(', ');
    const likeConditions = normalizedPaths.map(p =>
        `path LIKE '${p.replace(/'/g, "''")}%'`
    ).join(' OR ');
    const excludeConditions = normalizedPaths.map(p =>
        `path <> '${p.replace(/'/g, "''")}.sy'`
    ).join(' AND ');
    // 拼成单行 SQL，避免模板字符串换行问题
    const sql = 'SELECT ' + caseFields + ', box FROM blocks WHERE type = \'d\' AND (' + excludeConditions + ') AND (' + likeConditions + ') GROUP BY box;';
    const res = await querySql(sql);
    const result = {};
    for (const row of res) {
        const {box, ...counts} = row;
        result[box] = counts;
    }
    return result;
}

// 算法 复杂度O(n)
// 1 获取sql查询所有path和子文档的映射，格式化成 {"<box>": {"<path>": <num>}} 格式
// 2 将api结果中的path和映射对比，如果path子文档数>0则是目录，前置
const sortSearchResults = async (data) => {
    if (!data || !Array.isArray(data) || data.length === 0) {
        return data;
    }
    // 未开启目录优先则返回原始数据
    const dirsFirstElement = document.getElementById('dirsFirst');
    if (!dirsFirstElement.checked) return data;
    // 获取所有文档path
    const paths = data.map(item => item.path.replace('.sy', ''));
    // 获取path子文档数映射
    const pathMap = await getSubDocNumByPaths(paths);
    // 前置所有匹配到的目录
    const front = [];  // 存放前置目录
    const rest = [];   // 其他保留原序
    for (const item of data) {
        const path = item.path.trim();
        if ((pathMap[item?.box]?.[path] || 0) > 0) {
            front.push(item);
        } else {
            rest.push(item);
        }
    }
    // 合并：前置项 + 剩余项，均保持原始顺序
    return front.concat(rest);
}

const updateSearch = async () => {
    const ipElement = document.getElementById('ip')
    const tokenElement = document.getElementById('token')
    const savePathInput = document.getElementById('savePathInput')
    const savePathOptions = document.getElementById('savePathOptions')
    const savePathDisplay = document.getElementById('savePathDisplay')

    // Validate token
    if (!tokenElement.value || tokenElement.value.trim() === '') {
        const msg = chrome.i18n.getMessage('tip_token_miss') || 'Please configure the API token before clipping content'
        document.getElementById('log').innerHTML = msg
        return
    }

    // Validate token
    if (!tokenElement.value || tokenElement.value.trim() === '') {
        const msg = chrome.i18n.getMessage('tip_token_miss') || 'Please configure the API token before clipping content'
        document.getElementById('log').innerHTML = msg
        return
    }

    // Normalize base URL
    let base = (ipElement.value || '').trim()
    if (!base) base = 'http://127.0.0.1:6806'
    if (!/^https?:\/\//i.test(base)) base = 'http://' + base
    while (base.endsWith('/')) base = base.slice(0, -1)

    try {
        const response = await fetch(base + '/api/filetree/searchDocs', {
            method: 'POST',
            headers: {
                'Authorization': 'Token ' + tokenElement.value,
                'Content-Type': 'application/json; charset=UTF-8',
            },
            body: JSON.stringify({
                k: savePathInput.value || '',
                flashcard: false,
            })
        })
        if (response.status === 401 || response.status === 403) {
            const msg = chrome.i18n.getMessage('tip_token_invalid') || 'Invalid API token'
            document.getElementById('log').innerHTML = msg
            return
        }
        if (response.status !== 200) {
            const msg = chrome.i18n.getMessage('tip_siyuan_kernel_unavailable') || 'Please start SiYuan and ensure network connectivity before trying again'
            document.getElementById('log').innerHTML = msg
            return
        }
        document.getElementById('log').innerHTML = ''
        let data
        try {
            data = await response.json()
        } catch (e) {
            const msg = chrome.i18n.getMessage('tip_siyuan_kernel_unavailable') || 'Please start SiYuan and ensure network connectivity before trying again'
            document.getElementById('log').innerHTML = msg
            return
        }
        if (!data || data.code !== 0 || !Array.isArray(data.data)) {
            return
        }
        let optionsHTML = ''
        let selectedHPath = ''

        const searchList = await sortSearchResults(data.data, savePathInput.value || '');
        searchList.forEach(doc => {
            const parentDoc = String(doc.path).substring(String(doc.path).lastIndexOf('/') + 1).replace('.sy', '')
            let selectedClass = ""
            if (savePathDisplay.dataset.notebook === doc.box && savePathDisplay.dataset.parent === parentDoc &&
                savePathDisplay.dataset.parenthpath === doc.hPath) {
                selectedClass = "selected";
                selectedHPath = doc.hPath
            }
            optionsHTML += `<li ${selectedClass} data-notebook="${doc.box}" data-parent="${parentDoc}">${escapeHtml(doc.hPath)}</li>`
        })
        savePathOptions.innerHTML = optionsHTML

        // 如果有选中的，更新显示
        if (selectedHPath) {
            savePathDisplay.textContent = selectedHPath
        }
    } catch (e) {
        const msg = chrome.i18n.getMessage('tip_siyuan_kernel_unavailable') || 'Please start SiYuan and ensure network connectivity before trying again'
        document.getElementById('log').innerHTML = msg
    }
}

const updateDatabaseSearch = () => {
    const ipElement = document.getElementById('ip')
    const tokenElement = document.getElementById('token')
    const databaseInput = document.getElementById('databaseInput')
    const databaseOptions = document.getElementById('databaseOptions')
    const databaseDisplay = document.getElementById('databaseDisplay')

    fetch(ipElement.value + '/api/av/searchAttributeView', {
        method: 'POST',
        headers: {
            'Authorization': 'Token ' + tokenElement.value,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            avID: "", // Search in all AVs
            keyword: databaseInput.value,
        })
    }).then((response) => {
        if (response.status !== 200) {
            document.getElementById('log').innerHTML = "Database search: Authentication failed or API error."
            return null
        }
        document.getElementById('log').innerHTML = ""
        return response.json()
    }).then((response) => {
        if (!response || response.code !== 0) {
            if (response && response.msg) {
                document.getElementById('log').innerHTML = "Database search: " + response.msg
            } else {
                document.getElementById('log').innerHTML = "Database search (nil resp): Authentication failed or API error."
            }
            return
        }

        let optionsHTML = ''
        if (!databaseInput.value.trim()) {
            optionsHTML = `<li data-id="">${siyuanLangData.database_none.message}</li>`
        }
        let selectedName = '-- Select Database --'
        if (response.data && response.data.results) {
            response.data.results.forEach(db => {
                if (!db.avName) {
                    return;
                }

                let selectedClass = ""
                if (databaseDisplay.dataset.selectedId === db.avID) {
                    selectedClass = "selected";
                    selectedName = db.avName
                }
                optionsHTML += `<li ${selectedClass} data-id="${db.avID}">${escapeHtml(db.avName)}</li>`
            })
        }
        databaseOptions.innerHTML = optionsHTML

        // 如果有选中的，更新显示
        if (selectedName !== '-- Select Database --') {
            databaseDisplay.textContent = selectedName
        }
    }).catch(e => {
        console.error("Database search fetch error:", e)
        document.getElementById('log').innerHTML = "Database search: Network error or SiYuan not available."
    })
}

// 收藏功能的数据库搜索
const updateSaveToAVDatabaseSearch = () => {
    const ipElement = document.getElementById('ip')
    const tokenElement = document.getElementById('token')
    const databaseInput = document.getElementById('saveToAVDatabaseInput')
    const databaseOptions = document.getElementById('saveToAVDatabaseOptions')
    const databaseDisplay = document.getElementById('saveToAVDatabaseDisplay')

    fetch(ipElement.value + '/api/av/searchAttributeView', {
        method: 'POST',
        headers: {
            'Authorization': 'Token ' + tokenElement.value,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            avID: "",
            keyword: databaseInput.value,
        })
    }).then((response) => {
        if (response.status !== 200) {
            return null
        }
        return response.json()
    }).then((response) => {
        if (!response || response.code !== 0) {
            return
        }

        let optionsHTML = ''
        if (!databaseInput.value.trim()) {
            optionsHTML = `<li data-id="">无</li>`
        }
        let selectedName = '-- 选择数据库 --'
        if (response.data && response.data.results) {
            response.data.results.forEach(db => {
                if (!db.avName) {
                    return;
                }

                let selectedClass = ""
                if (databaseDisplay.dataset.selectedId === db.avID) {
                    selectedClass = "selected";
                    selectedName = db.avName
                }
                optionsHTML += `<li ${selectedClass} data-id="${db.avID}">${escapeHtml(db.avName)}</li>`
            })
        }
        databaseOptions.innerHTML = optionsHTML

        if (selectedName !== '-- 选择数据库 --') {
            databaseDisplay.textContent = selectedName
        }
    }).catch(e => {
        console.error("SaveToAV Database search fetch error:", e)
    })
}

const escapeHtml = (unsafe) => {
    if (unsafe == null) return ''
    const s = String(unsafe)
    return s
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

// Add i18n support https://github.com/siyuan-note/siyuan/issues/13559
let siyuanLangData = null;
let siyuanLangCode = null;

function siyuanResolveLocale(lang) {
    try {
        const available = ['ar', 'de', 'en', 'es', 'fr', 'he', 'it', 'ja', 'pl', 'ru', 'zh_CN', 'zh_TW'];
        if (!lang) return 'en';
        let code = String(lang).replace('-', '_');
        if (code.toLowerCase().startsWith('zh')) {
            const lower = code.toLowerCase();
            if (lower.includes('tw') || lower.includes('hk') || lower.includes('mo') || lower.includes('hant')) {
                return 'zh_TW';
            }
            return 'zh_CN';
        }
        if (available.includes(code)) return code;
        const base = code.split('_')[0];
        if (available.includes(base)) return base;
        return 'en';
    } catch (e) {
        return 'en';
    }
}

function siyuanGetDefaultLangCode() {
    const raw = chrome.i18n.getUILanguage() || navigator.language || navigator.userLanguage || 'en';
    return siyuanResolveLocale(raw);
}

// 合并当前语言和英语（en）翻译的函数
async function siyuanMergeTranslations(translations, langCode) {
    // 默认语言是英语（en）
    const defaultLangCode = 'en';

    // 加载英语（en）翻译文件
    let defaultTranslations = {};

    // 如果当前语言不是英语，则加载英语翻译文件
    if (langCode !== defaultLangCode) {
        const enTranslationFile = chrome.runtime.getURL(`_locales/${defaultLangCode}/messages.json`);
        try {
            const response = await fetch(enTranslationFile);
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            const enData = await response.json();
            defaultTranslations = enData;
        } catch (err) {
            console.error("Failed to load English translation:", err);
        }
    }

    // 合并当前语言翻译和英语翻译，缺失的字段使用英语翻译
    const merged = {...defaultTranslations, ...translations};
    return merged;
}

async function siyuanLoadLanguageFile(langCode, callback) {
    const normalized = (typeof siyuanResolveLocale === 'function') ? siyuanResolveLocale(langCode) : (langCode || 'en');

    if (siyuanLangData && siyuanLangCode === normalized) {
        callback(siyuanLangData);
        return;
    }

    const tryLoad = async (code) => {
        try {
            const translationFile = chrome.runtime.getURL(`_locales/${code}/messages.json`);
            const response = await fetch(translationFile);
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            return await response.json();
        } catch (e) {
            return null;
        }
    };

    let data = await tryLoad(normalized);
    if (!data) data = await tryLoad('en');
    if (!data) data = {};

    const mergedData = await siyuanMergeTranslations(data, normalized);
    siyuanLangData = mergedData;
    siyuanLangCode = normalized;
    callback(mergedData);
}

function siyuanTranslateDOM(translations) {
    const t = translations || {};
    const elements = document.querySelectorAll('[data-i18n]');
    elements.forEach(element => {
        const key = element.getAttribute('data-i18n');
        const msg = t[key] && t[key].message ? t[key].message : null;
        if (!msg) {
            return;
        }
        if ('placeholder' in element) {
            element.placeholder = msg;
        } else {
            element.textContent = msg;
        }
    });

    const templateHelp = document.getElementById('templateHelp');
    if (templateHelp && t.template_help && t.template_help.message) {
        templateHelp.innerHTML = t.template_help.message;
    }
}

// 关闭所有下拉菜单
function closeAllDropdowns() {
    document.querySelectorAll('.dropdown-menu').forEach(menu => {
        menu.classList.remove('open')
    })
}

// ==================== 收藏到数据库功能 ====================

// 获取当前活动标签页的URL和标题
async function getCurrentTabInfo() {
    return new Promise((resolve, reject) => {
        chrome.tabs.query({ currentWindow: true, active: true }, (tabs) => {
            if (tabs && tabs.length > 0) {
                resolve({
                    url: tabs[0].url || '',
                    title: tabs[0].title || '',
                    favicon: tabs[0].favIconUrl || ''
                })
            } else {
                reject(new Error('No active tab found'))
            }
        })
    })
}

// 获取属性视图的字段定义
async function getAVFields(avID) {
    const ipElement = document.getElementById('ip')
    const tokenElement = document.getElementById('token')

    let base = (ipElement.value || '').trim()
    if (!base) base = 'http://127.0.0.1:6806'
    if (!/^https?:\/\//i.test(base)) base = 'http://' + base
    while (base.endsWith('/')) base = base.slice(0, -1)

    console.log('getAVFields - URL:', base, 'avID:', avID, 'token:', tokenElement.value ? 'set' : 'empty')

    const response = await fetch(base + '/api/av/getAttributeView', {
        method: 'POST',
        headers: {
            'Authorization': 'Token ' + tokenElement.value,
            'Content-Type': 'application/json; charset=UTF-8',
        },
        body: JSON.stringify({ id: avID })
    })

    console.log('getAVFields - response status:', response.status)

    const data = await response.json()
    console.log('getAVFields - response data:', data)
    if (data.code !== 0) {
        throw new Error(data.msg || 'API error')
    }

    return data.data?.av?.keyValues || []
}

// 渲染字段编辑表单
function renderAVFieldsForm(fields, tabInfo) {
    const form = document.getElementById('avFieldsForm')
    form.innerHTML = ''
    console.log('renderAVFieldsForm - fields count:', fields.length)
    console.log('renderAVFieldsForm - fields:', JSON.stringify(fields.map(f => ({ name: f.key?.name, type: f.key?.type, id: f.key?.id }))))

    fields.forEach((field, index) => {
        const key = field.key
        const keyID = key.id
        const keyName = key.name || `Field ${index + 1}`
        const keyType = key.type

        const fieldDiv = document.createElement('div')
        fieldDiv.style.marginBottom = '12px'

        const label = document.createElement('label')
        label.className = 'b3-label'
        label.textContent = keyName
        label.style.display = 'block'
        label.style.marginBottom = '4px'
        fieldDiv.appendChild(label)

        let inputElement = null

        switch (keyType) {
            case 'block':
                inputElement = document.createElement('input')
                inputElement.type = 'text'
                inputElement.className = 'b3-text-field'
                inputElement.style.width = '100%'
                inputElement.value = tabInfo.title
                inputElement.placeholder = '网页标题'
                inputElement.dataset.keyID = keyID
                inputElement.dataset.keyType = 'block'
                break

            case 'text':
            case 'url':
            case 'email':
            case 'phone':
                inputElement = document.createElement('input')
                inputElement.type = 'text'
                inputElement.className = 'b3-text-field'
                inputElement.style.width = '100%'
                inputElement.dataset.keyID = keyID
                inputElement.dataset.keyType = keyType
                if (keyType === 'url') {
                    inputElement.value = tabInfo.url
                    inputElement.placeholder = 'URL'
                }
                break

            case 'number':
                inputElement = document.createElement('input')
                inputElement.type = 'number'
                inputElement.className = 'b3-text-field'
                inputElement.style.width = '100%'
                inputElement.dataset.keyID = keyID
                inputElement.dataset.keyType = keyType
                break

            case 'date':
                inputElement = document.createElement('input')
                inputElement.type = 'datetime-local'
                inputElement.className = 'b3-text-field'
                inputElement.style.width = '100%'
                inputElement.dataset.keyID = keyID
                inputElement.dataset.keyType = keyType
                break

            case 'checkbox':
                inputElement = document.createElement('input')
                inputElement.type = 'checkbox'
                inputElement.id = 'checkbox_' + keyID
                inputElement.style.width = 'auto'
                inputElement.dataset.keyID = keyID
                inputElement.dataset.keyType = keyType
                const checkboxWrapper = document.createElement('div')
                checkboxWrapper.appendChild(inputElement)
                const checkboxLabel = document.createElement('label')
                checkboxLabel.setAttribute('for', 'checkbox_' + keyID)
                checkboxLabel.style.marginLeft = '8px'
                checkboxLabel.style.cursor = 'pointer'
                checkboxWrapper.appendChild(checkboxLabel)
                fieldDiv.appendChild(label)
                fieldDiv.appendChild(checkboxWrapper)
                form.appendChild(fieldDiv)
                return

            case 'select':
                inputElement = document.createElement('select')
                inputElement.className = 'b3-select'
                inputElement.style.width = '100%'
                inputElement.dataset.keyID = keyID
                inputElement.dataset.keyType = keyType

                const emptyOption = document.createElement('option')
                emptyOption.value = ''
                emptyOption.textContent = '-- 选择 --'
                inputElement.appendChild(emptyOption)

                if (key.options && Array.isArray(key.options)) {
                    key.options.forEach(opt => {
                        const optData = typeof opt === 'object' ? opt : { name: opt, color: '1' }
                        const option = document.createElement('option')
                        option.value = optData.name || optData
                        option.textContent = optData.name || optData
                        if (optData.color) {
                            option.dataset.color = optData.color
                        }
                        inputElement.appendChild(option)
                    })
                }
                break

            case 'mSelect':
                const mSelectContainer = document.createElement('div')
                mSelectContainer.style.border = '1px solid var(--b3-border-color)'
                mSelectContainer.style.borderRadius = '6px'
                mSelectContainer.style.padding = '8px'
                mSelectContainer.style.maxHeight = '120px'
                mSelectContainer.style.overflowY = 'auto'

                if (key.options && Array.isArray(key.options)) {
                    key.options.forEach(opt => {
                        const optData = typeof opt === 'object' ? opt : { name: opt, color: '1' }
                        const optName = optData.name || optData
                        const optColor = optData.color || '1'
                        const optWrapper = document.createElement('label')
                        optWrapper.style.display = 'flex'
                        optWrapper.style.alignItems = 'center'
                        optWrapper.style.marginBottom = '4px'
                        optWrapper.style.cursor = 'pointer'

                        const checkbox = document.createElement('input')
                        checkbox.type = 'checkbox'
                        checkbox.value = optName
                        checkbox.dataset.keyID = keyID
                        checkbox.dataset.keyType = keyType
                        checkbox.dataset.optColor = optColor
                        checkbox.style.marginRight = '8px'

                        const optLabel = document.createElement('span')
                        optLabel.textContent = optName

                        optWrapper.appendChild(checkbox)
                        optWrapper.appendChild(optLabel)
                        mSelectContainer.appendChild(optWrapper)
                    })
                }

                fieldDiv.appendChild(label)
                fieldDiv.appendChild(mSelectContainer)

                // 手动输入多选分类的输入框
                const customInput = document.createElement('input')
                customInput.type = 'text'
                customInput.className = 'b3-text-field'
                customInput.placeholder = '手动输入分类，用中英文逗号分隔'
                customInput.style.width = '100%'
                customInput.style.marginTop = '8px'
                customInput.dataset.keyID = keyID
                customInput.dataset.keyType = 'mSelectCustom'
                fieldDiv.appendChild(customInput)

                form.appendChild(fieldDiv)
                return

            default:
                inputElement = document.createElement('input')
                inputElement.type = 'text'
                inputElement.className = 'b3-text-field'
                inputElement.style.width = '100%'
                inputElement.dataset.keyID = keyID
                inputElement.dataset.keyType = keyType
        }

        if (inputElement) {
            fieldDiv.appendChild(inputElement)
        }

        form.appendChild(fieldDiv)
    })
}

// 保存到数据库
async function saveToAV() {
    const ipElement = document.getElementById('ip')
    const tokenElement = document.getElementById('token')
    const databaseDisplay = document.getElementById('saveToAVDatabaseDisplay')
    const saveToAVMsg = document.getElementById('saveToAVMsg')

    const avID = databaseDisplay.dataset.selectedId
    if (!avID) {
        saveToAVMsg.textContent = '请先选择一个收藏数据库'
        saveToAVMsg.style.color = 'var(--b3-theme-error)'
        saveToAVMsg.style.display = 'block'
        return
    }

    let base = (ipElement.value || '').trim()
    if (!base) base = 'http://127.0.0.1:6806'
    if (!/^https?:\/\//i.test(base)) base = 'http://' + base
    while (base.endsWith('/')) base = base.slice(0, -1)

    const blocksValues = [[]]

    const textInputs = document.querySelectorAll('#avFieldsForm input[data-key-i-d], #avFieldsForm select[data-key-i-d]')
    console.log('saveToAV - found textInputs count:', textInputs.length)
    textInputs.forEach(input => {
        const keyID = input.dataset.keyID
        const keyType = input.dataset.keyType
        console.log('saveToAV - processing input keyID:', keyID, 'keyType:', keyType, 'value:', input.value)
        if (!keyID) return
        // mSelect 由单独的 checkbox 和 input 处理
        if (keyType === 'mSelect' || keyType === 'mSelectCustom') return

        let valueObj = null

        switch (keyType) {
            case 'block':
                if (input.value.trim()) {
                    valueObj = {
                        keyID: keyID,
                        type: 'block',
                        block: { content: input.value.trim() }
                    }
                }
                break
            case 'text':
                if (input.value.trim()) {
                    valueObj = {
                        keyID: keyID,
                        type: 'text',
                        text: { content: input.value.trim() }
                    }
                }
                break
            case 'url':
                if (input.value.trim()) {
                    valueObj = {
                        keyID: keyID,
                        type: 'url',
                        url: { content: input.value.trim() }
                    }
                }
                break
            case 'email':
                if (input.value.trim()) {
                    valueObj = {
                        keyID: keyID,
                        type: 'email',
                        email: { content: input.value.trim() }
                    }
                }
                break
            case 'phone':
                if (input.value.trim()) {
                    valueObj = {
                        keyID: keyID,
                        type: 'phone',
                        phone: { content: input.value.trim() }
                    }
                }
                break
            case 'number':
                if (input.value !== '') {
                    valueObj = {
                        keyID: keyID,
                        type: 'number',
                        number: { content: parseFloat(input.value) || 0 }
                    }
                }
                break
            case 'date':
                if (input.value) {
                    const timestamp = new Date(input.value).getTime()
                    valueObj = {
                        keyID: keyID,
                        type: 'date',
                        date: { content: timestamp, isNotEmpty: true }
                    }
                }
                break
            case 'checkbox':
                valueObj = {
                    keyID: keyID,
                    type: 'checkbox',
                    checkbox: { checked: input.checked }
                }
                break
            case 'select':
                if (input.value) {
                    const selectedOption = input.options[input.selectedIndex]
                    const color = selectedOption.dataset.color || '1'
                    valueObj = {
                        keyID: keyID,
                        type: 'select',
                        select: { content: input.value, color: color }
                    }
                }
                break
        }

        if (valueObj) {
            blocksValues[0].push(valueObj)
        }
    })

    const mSelectCheckboxes = document.querySelectorAll('#avFieldsForm input[data-key-i-d][data-key-type="mSelect"]')
    const mSelectMap = {}
    mSelectCheckboxes.forEach(cb => {
        const keyID = cb.dataset.keyID
        if (!mSelectMap[keyID]) {
            mSelectMap[keyID] = []
        }
        if (cb.checked) {
            mSelectMap[keyID].push({ content: cb.value, color: cb.dataset.optColor || '1' })
        }
    })

    const mSelectCustomInputs = document.querySelectorAll('#avFieldsForm input[data-key-i-d][data-key-type="mSelectCustom"]')
    mSelectCustomInputs.forEach(input => {
        const keyID = input.dataset.keyID
        if (!keyID) return
        if (!mSelectMap[keyID]) {
            mSelectMap[keyID] = []
        }
        const val = input.value.trim()
        if (val) {
            const items = val.split(/[,，]/)
            items.forEach(item => {
                const trimmed = item.trim()
                if (trimmed) {
                    if (!mSelectMap[keyID].some(opt => opt.content === trimmed)) {
                        mSelectMap[keyID].push({ content: trimmed, color: '1' })
                    }
                }
            })
        }
    })

    Object.entries(mSelectMap).forEach(([keyID, options]) => {
        if (options.length > 0) {
            blocksValues[0].push({
                keyID: keyID,
                type: 'mSelect',
                mSelect: options
            })
        }
    })

    try {
        console.log('saveToAV - avID:', avID, 'blocksValues:', blocksValues)
        console.log('saveToAV - token:', tokenElement.value ? 'set' : 'empty')

        const response = await fetch(base + '/api/av/appendAttributeViewDetachedBlocksWithValues', {
            method: 'POST',
            headers: {
                'Authorization': 'Token ' + tokenElement.value,
                'Content-Type': 'application/json; charset=UTF-8',
            },
            body: JSON.stringify({
                avID: avID,
                blocksValues: blocksValues
            })
        })

        console.log('saveToAV - response status:', response.status)
        const data = await response.json()
        console.log('saveToAV - response data:', data)

        if (data.code !== 0) {
            throw new Error(data.msg || 'Save failed')
        }

        saveToAVMsg.textContent = '收藏成功！'
        saveToAVMsg.style.color = 'var(--b3-theme-success)'
        saveToAVMsg.style.display = 'block'

        setTimeout(() => {
            document.getElementById('saveToAVModal').style.display = 'none'
            saveToAVMsg.style.display = 'none'
        }, 1500)

    } catch (e) {
        console.error('saveToAV error:', e)
        saveToAVMsg.textContent = '保存失败：' + (e.message || 'Unknown error')
        saveToAVMsg.style.color = 'var(--b3-theme-error)'
        saveToAVMsg.style.display = 'block'
    }
}

// 初始化收藏功能
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOMContentLoaded fired - saveToAV init starting')
    // 收藏网页按钮点击事件
    const saveToAVBtn = document.getElementById('saveToAV')
    console.log('saveToAV button found:', !!saveToAVBtn)
    if (saveToAVBtn) {
        saveToAVBtn.addEventListener('click', async () => {
            console.log('saveToAV button clicked!')
            const databaseDisplay = document.getElementById('saveToAVDatabaseDisplay')
            const avID = databaseDisplay.dataset.selectedId

            if (!avID) {
                document.getElementById('log').textContent = '请先选择一个收藏数据库'
                return
            }

            try {
                const tabInfo = await getCurrentTabInfo()
                const fields = await getAVFields(avID)
                renderAVFieldsForm(fields, tabInfo)
                document.getElementById('saveToAVModal').style.display = 'block'
                document.getElementById('saveToAVMsg').style.display = 'none'
            } catch (e) {
                document.getElementById('log').textContent = '获取字段定义失败：' + (e.message || 'Unknown error')
            }
        })
    }

    // 关闭弹窗按钮
    const closeBtn = document.getElementById('closeSaveToAV')
    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            document.getElementById('saveToAVModal').style.display = 'none'
        })
    }

    const cancelBtn = document.getElementById('cancelSaveToAV')
    if (cancelBtn) {
        cancelBtn.addEventListener('click', () => {
            document.getElementById('saveToAVModal').style.display = 'none'
        })
    }

    const confirmBtn = document.getElementById('confirmSaveToAV')
    if (confirmBtn) {
        confirmBtn.addEventListener('click', saveToAV)
    }

    const modal = document.getElementById('saveToAVModal')
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.style.display = 'none'
            }
        })
    }
})
