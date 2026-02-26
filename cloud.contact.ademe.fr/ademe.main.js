var formValide = false;
var validationModeActive = false;

// Fonction pour encoder un objet File en base64
function encodeFileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onloadend = () => {
            // Convertir le contenu du fichier en base64
            const base64String = reader.result; // Cela inclut le type MIME et la chaîne base64

            // Créer une chaîne contenant toutes les informations sous forme de JSON
            const fileData = {
                name: file.name,
                size: file.size,
                type: file.type,
                lastModified: file.lastModified,
                base64: base64String // Contenu du fichier en base64
            };

            // Convertir l'objet en chaîne JSON
            const jsonString = JSON.stringify(fileData);
            // Encoder la chaîne JSON en base64
            const encodedData = btoa(jsonString); // Encodage en base64
            resolve(encodedData);
        };

        reader.onerror = (error) => {
            reject(error);
        };

        // Lire le fichier comme Data URL (ce qui inclut la partie base64)
        reader.readAsDataURL(file);
    });
}

// Fonction d'alerte et désactivation du formulaire
function formAlert(form, alertTitle = "Une erreur s'est produite.", alertDescription = "Veuillez rééssayer ultérieurement.", alertType = "error") {
    if (!form.querySelector('#formAlert')) {
        var formElements = form.querySelectorAll('fieldset, input, output, select, textarea, button');
        formElements.forEach(function(element) {
            element.disabled = true;
        });
        var alertDiv = document.createElement('div');
        alertDiv.id = 'formAlert';
        alertDiv.className = 'fr-alert fr-alert--' + alertType + ' fr-mb-4w';
        var title = document.createElement('h2');
        title.className = 'fr-alert__title';
        title.innerHTML = alertTitle;
        var description = document.createElement('p');
        description.innerHTML = alertDescription;
        alertDiv.appendChild(title);
        alertDiv.appendChild(description);
        if (document.getElementById(form.id + "-fieldset-messages")) {
            document.getElementById(form.id + "-fieldset-messages").appendChild(alertDiv);
        } else {
            form.insertBefore(alertDiv, form.firstChild);
        }
    }
}

// Fonction d'ajout de notice
function generateNotice(noticeTarget = document.querySelector('main'), noticeTitle = "Vos préférences ont bien été mises à jour.", noticeType = "success", noticeDesc = null) {
    if (noticeTarget.parentElement.querySelector('#mainNotice')) {
        noticeTarget.parentElement.querySelector('#mainNotice').remove();
    }
    const notice = document.createElement('div');
    notice.id = 'mainNotice';
    notice.className = 'fr-notice fr-notice--' + noticeType;
    var container = document.createElement('div');
    container.className = 'fr-container';
    var noticeBody = document.createElement('div');
    noticeBody.className = 'fr-notice__body';
    var noticeParagraph = document.createElement('p');
    var closeNotice = document.createElement('button');
    closeNotice.className = 'fr-btn--close fr-btn';
    closeNotice.title = 'Masquer le message';
    closeNotice.textContent = 'Masquer le message';
    closeNotice.onclick = function() {
        notice.remove();
    };
    var noticeTitleSpan = document.createElement('span');
    noticeTitleSpan.className = 'fr-notice__title';
    noticeTitleSpan.innerHTML = noticeTitle;
    noticeParagraph.appendChild(noticeTitleSpan);
    if (noticeDesc) {
        var noticeDescSpan = document.createElement("span");
        noticeDescSpan.className = "fr-notice__desc";
        noticeDescSpan.innerHTML = noticeDesc;
        noticeParagraph.appendChild(noticeDescSpan);
    }
    noticeBody.appendChild(noticeParagraph);
    noticeBody.appendChild(closeNotice);
    container.appendChild(noticeBody);
    notice.appendChild(container);

    noticeTarget.parentNode.insertBefore(notice, noticeTarget);
}

function isFormComplete(form) {
    var requiredFields = form.querySelectorAll(':required');
    var isValid = true; // Nouvelle variable pour suivre l'état général
    var validatedGroups = new Set();
    
    for (var i = 0; i < requiredFields.length; i++) {
        var field = requiredFields[i];

        if (field.type === 'checkbox' && field.closest('[data-min-required]')) {
            var groupElement = field.closest('[data-min-required]');
            var groupId = groupElement.id || groupElement.dataset.minRequired;
            
            if (!validatedGroups.has(groupId)) {
                // IMPORTANT : On appelle la fonction qui gère l'affichage visuel
                // MAIS on utilise son résultat pour la variable générale 'isValid'
                if (!isCheckboxGroupValid(groupElement)) {
                    isValid = false; // Le formulaire est invalide, mais on continue la boucle
                }
                validatedGroups.add(groupId);
            }
            continue; 
        }
        
        // Validation standard
        if (!field.checkValidity()) {
            isValid = false; // Le formulaire est invalide
        }
    }
    
    // Le script a parcouru tous les champs et mis à jour l'affichage visuel
    return isValid; // Retourne l'état final
}

// Fonction pour activer/désactiver le bouton de soumission en fonction des champs requis et du captcha
function enableSubmitButton(form, enable = true) {
    var submitButton = form.querySelector('button[type="submit"]:not([data-fr-next-step="0"])');
    if (submitButton && (submitButton.disabled == enable) && submitButton.classList.contains("ademe-submit-to-enable")) {
        submitButton.disabled = !enable;
    } else if (submitButton && !submitButton.classList.contains("ademe-submit-to-enable")) {
        submitButton.disabled = false;
    }
}

// Fonction de MAJ des champs du stepper lors des changements d'étapes
function updateStepper(stepper, step = 1) {
    var steps = stepper.parentElement.querySelectorAll('.fr-step');
    var totalSteps = steps.length;

    if (stepper.querySelector('.fr-stepper__title') && stepper.querySelector('.fr-stepper__steps') && stepper.querySelector('.fr-stepper__details') && stepper.parentElement.querySelector('button[type="button"].ademe-btn--stepper') && stepper.parentElement.querySelector('button[type="submit"].ademe-btn--stepper') && totalSteps > 1) {
        // Mise à jour du titre
        var currentStepEl = Array.from(steps).find((stepEl) => stepEl.getAttribute('data-fr-step') == step);
        // Vérification de la langue
        if (window.location.href == 'https://cloud.contact.ademe.fr/act-en') {
            stepper.querySelector('.fr-stepper__title').innerHTML = currentStepEl.getAttribute('data-fr-step-title') + '<span class="fr-stepper__state">Step ' + step + ' on ' + totalSteps + '</span>';
        } else {
            stepper.querySelector('.fr-stepper__title').innerHTML = currentStepEl.getAttribute('data-fr-step-title') + '<span class="fr-stepper__state">Étape ' + step + ' sur ' + totalSteps + '</span>';
        }

        // Mise à jour de l'attribut 'data-fr-current-step'
        stepper.querySelector('.fr-stepper__steps').setAttribute('data-fr-current-step', step);

        // Mise à jour des détails de l'étape suivante
        var nextStepEl = Array.from(steps).find((stepEl) => stepEl.getAttribute('data-fr-step') == step + 1);
        if (nextStepEl) {
            // Vérification de la langue
            if (window.location.href == 'https://cloud.contact.ademe.fr/act-en') {
                stepper.querySelector('.fr-stepper__details').innerHTML = '<span class="fr-text--bold">Next step :</span> ' + nextStepEl.getAttribute('data-fr-step-title');
            } else {
                stepper.querySelector('.fr-stepper__details').innerHTML = '<span class="fr-text--bold">Étape suivante :</span> ' + nextStepEl.getAttribute('data-fr-step-title');
            }
        } else {
            stepper.querySelector('.fr-stepper__details').innerHTML = '';
        }

        // Affichage du step actuel et désactivation des champs de formulaire pour les étapes non actuelles
        steps.forEach(function(stepEl) {
            stepEl.style.display = 'none';
            var formFields = stepEl.querySelectorAll('fieldset:not([data-toggle="disabled"]), input:not([data-toggle="disabled"]), output:not([data-toggle="disabled"]), select:not([data-toggle="disabled"]), textarea:not([data-toggle="disabled"]), button:not([data-toggle="disabled"])');
            formFields.forEach(function(formField) {
                if (step == totalSteps) {
                    formField.disabled = false; // Activer tous les champs à la dernière étape
                } else {
                    formField.disabled = (stepEl !== currentStepEl); // Désactiver les champs des étapes non actuelles
                }
            });
        });
        currentStepEl.style.display = 'block';

        // Gestion des boutons
        if (step == totalSteps) {
            stepper.parentElement.querySelectorAll('button[type="button"].ademe-btn--stepper')[0].setAttribute('data-fr-next-step', step - 1);
            stepper.parentElement.querySelectorAll('button[type="button"].ademe-btn--stepper')[1].setAttribute('data-fr-next-step', 0);
            stepper.parentElement.querySelector('button[type="submit"].ademe-btn--stepper').setAttribute('data-fr-next-step', 1);
        } else {
            stepper.parentElement.querySelectorAll('button[type="button"].ademe-btn--stepper')[0].setAttribute('data-fr-next-step', step - 1);
            stepper.parentElement.querySelectorAll('button[type="button"].ademe-btn--stepper')[1].setAttribute('data-fr-next-step', step + 1);
            stepper.parentElement.querySelector('button[type="submit"].ademe-btn--stepper').setAttribute('data-fr-next-step', 0);
        }
        var inputs = currentStepEl.querySelectorAll('input, select, textarea, button');
        for (var i = 0; i < inputs.length; i++) {
            if (inputs[i].offsetParent != null) {
                inputs[i].focus();
                break;
            }
        }
    } else {
        stepper.innerHTML = '<h2 class="fr-stepper__title">Le composant "Indicateur d\'étapes" est incomplet. En tant que développeur, veuillez revoir le code HTML.</h2>'
    }
}

// Fonction pour formater le numéro de SIRET
function formatSiret(input) {
    let value = input.value.replace(/\s+/g, '');
    let formatted = '';
    for (let i = 0; i < value.length; i++) {
        if (i == 3 || i == 6 || i == 9) {
            formatted += ' ';
        }
        formatted += value[i];
    }
    input.value = formatted;
}

// Fonction pour limiter les entrées et le nombre de caractères
function isAllowedKey(event, input, maxLength, type = false, specialChars = []) {
    var charCode = (event.which) ? event.which : event.keyCode;
    var charStr = String.fromCharCode(charCode);
    if (type) {
        // Limite les entrées possibles
        var isAlpha = (charCode >= 65 && charCode <= 90) || (charCode >= 97 && charCode <= 122);
        var isNum = charCode >= 48 && charCode <= 57;
        var isAlphaNum = isAlpha || isNum;
        var isSpecialChar = specialChars.some(char => char == charStr);
        if (type == 'alpha' && !isAlpha && !isSpecialChar) {
            return false;
        }
        if (type == 'num' && !isNum && !isSpecialChar) {
            return false;
        }
        if (type == 'alphanum' && !isAlphaNum && !isSpecialChar) {
            return false;
        }
    }
    // Limite la taille de l'input
    var isTextSelected = input.selectionStart != input.selectionEnd;
    if (!isTextSelected && input.value.replace(/\s+/g, '').length >= maxLength) {
        return false;
    }
    return true;
}

// Fonction pour activation/désactivation des "ademe-radio-group--input"
document.addEventListener('DOMContentLoaded', function() {
    const radioOtherInputGroups = document.querySelectorAll('.ademe-radio-group--input');
    radioOtherInputGroups.forEach(function(group) {
        const radioButton = group.querySelector('input[type="radio"]');
        const textInput = group.querySelector('input[type="text"]');
        radioButton.closest('form').addEventListener('change', function() {
            if (radioButton.checked) {
                textInput.disabled = false;
                if (radioButton.required) {
                    textInput.setAttribute('required', 'required');
                }
            } else {
                textInput.disabled = true;
                textInput.removeAttribute('required');
            }
            enableSubmitButton(radioButton.closest('form'), isFormComplete(radioButton.closest('form')));
        });
    });
});

// Fonction de redirection 'onclick'
function jumpto(anchor) {
    window.location.href = anchor;
}

// Fonction d'activation/désactivation de champs dynamique (focntionne avec les checkbox, radio-button, select & option
function handleToggle(toggleEl) {
    var toggleActions = Object.keys(toggleEl.dataset)
        .filter(key => key.startsWith('toggle')) // Trouve toutes les clés commençant par 'toggle'
        .map(key => ({
            toggleAction: key.replace('toggle', '').toLowerCase(),
            toggleIds: toggleEl.dataset[key]
        })); // Récupère les actions
    var isChecked = toggleEl.checked || (((toggleEl.tagName == 'INPUT' && toggleEl.type != 'checkbox') || toggleEl.tagName == 'SELECT') && toggleEl.value && toggleEl.checkValidity()) || (toggleEl.tagName == 'OPTION' && toggleEl.selected);

    toggleActions.forEach(function({
        toggleAction,
        toggleIds
    }) {
        if (toggleIds) {
            toggleIds.split(' ').forEach(function(toggleId) {
                var targetElement = document.getElementById(toggleId);
                if (targetElement) {
                    var parent = targetElement.closest('.fr-fieldset__element');

                    // Vérifie si tous les éléments décléchencheurs sont off
                    var allOff = true;
                    if (['show', 'hide', 'enable', 'disable', 'require', 'option', 'active', 'readonly'].includes(toggleAction)) {
                        Array.from(document.querySelectorAll("[data-toggle-" + toggleAction + "]")).forEach(function(sameToggle) {
                            var sameToggleAttr = sameToggle.getAttribute("data-toggle-" + toggleAction);
                            if (sameToggleAttr && sameToggleAttr.split(' ').includes(toggleId) && sameToggle != toggleEl && (sameToggle.checked || (sameToggle.tagName == 'OPTION' && sameToggle.selected) || (sameToggle.tagName == 'SELECT' && sameToggle.checkValidity()))) {
                                allOff = false;
                            }
                        });
                    }

                    if (isChecked || allOff) {
                        switch (toggleAction) {
                            case 'show':
                                if (targetElement.tagName == 'OPTION') {
                                    targetElement.style.display = isChecked ? 'block' : 'none';
                                } else if (parent) {
                                    parent.style.display = isChecked ? 'block' : 'none';
                                }
                                targetElement.disabled = !isChecked;
                                targetElement.setAttribute('data-toggle', isChecked ? 'enabled' : 'disabled');
                                break;
                            case 'hide':
                                if (targetElement.tagName == 'OPTION') {
                                    targetElement.style.display = isChecked ? 'none' : 'block';
                                } else if (parent) {
                                    parent.style.display = isChecked ? 'none' : 'block';
                                }
                                targetElement.disabled = isChecked;
                                targetElement.setAttribute('data-toggle', isChecked ? 'disabled' : 'enabled');
                                break;
                            case 'enable':
                                targetElement.disabled = !isChecked;
                                targetElement.setAttribute('data-toggle', isChecked ? 'enabled' : 'disabled');
                                break;
                            case 'disable':
                                targetElement.disabled = isChecked;
                                targetElement.setAttribute('data-toggle', isChecked ? 'disabled' : 'enabled');
                                break;
                            case 'require':
                                targetElement.required = isChecked;
                                document.querySelector("label[for=" + targetElement.id + "] .ademe-hint-text--inline").style.display = isChecked ? 'none' : 'inline';
                                break;
                            case 'option':
                                targetElement.required = !isChecked;
                                document.querySelector("label[for=" + targetElement.id + "] .ademe-hint-text--inline").style.display = isChecked ? 'inline' : 'none';
                                break;
                            case 'active':
                                targetElement.readOnly = !isChecked;
                                break;
                            case 'readonly':
                                targetElement.readOnly = isChecked;
                                break;
                            case 'default':
                                /* script ici pour gérer le toggle avec une checkbox validée au minimum */
                                var defaultGroup = toggleEl.getAttribute('data-toggle-default');
                                var groupCheckboxes = document.querySelectorAll('[data-toggle-default="' + defaultGroup + '"]');
                                var anyChecked = Array.from(groupCheckboxes).some(function(checkbox) {
                                    return checkbox.checked && checkbox !== targetElement;
                                });
                                if (!anyChecked) {
                                    targetElement.checked = true;
                                    targetElement.readOnly = true;
                                } else {
                                    targetElement.readOnly = false;
                                }
                                break;
                            case 'linked':
                                targetElement.checked = isChecked;
                                break;
                            default:
                                break;
                        }
                    }
                }
            });
        }
    });
}

// Fonction de remplissage automatique de champs adresse avec données data-attributes
function fillFields(fromLi, dataPrefix = "") {
    var fields = {};
    var regex = new RegExp("^" + dataPrefix + "(.+)$");
    for (var key in fromLi.dataset) {
        // la propriété .dataset retourne les data-attributes HTML en camelCase, sans le préfixe 'data-' (exemple: 'data-address-street' devient 'addressStreet')
        if (fromLi.dataset[key] != undefined) {
            var match = key.match(regex);
            if (match) {
                var fieldId = match[1].toLowerCase();
                fields[fieldId] = fromLi.dataset[key];
            }
        }
    }
    // Pour chaque attribut défini, on rempli le champ correspondant dans le formulaire
    for (var key in fields) {
        var field = document.getElementById(key);
        if (field) {
            field.value = fields[key];
        }
    }
}

// Fonction d'appel à l'API Adresse Data Gouv et remplissage de la liste d'options
function fetchAPIAddressDataGouv(query, returnList) {
    var url = "https://api-adresse.data.gouv.fr/search/?q=" + encodeURIComponent(query) + "&limit=10&autocomplete=1";
    fetch(url)
        .then(function(response) {
            return response.json();
        })
        .then(function(data) {
            if (returnList) {
                var listEl = document.createElement("ul");
                listEl.className = "ademe-address-list";
                data.features.forEach(function(feature) {
                    var listItem = document.createElement("li");
                    listItem.className = "ademe-address-item";
                    var street = feature.properties.name;
                    var postalcode = feature.properties.postcode || feature.properties.context.split(", ")[0].padEnd(5, '0');
                    var city = feature.properties.city;
                    var department = feature.properties.context.split(", ")[1];
                    var region = feature.properties.context.split(", ")[2] || department;
                    listItem.innerHTML = street + " <b>" + postalcode + ", " + city + ", " + region + "</b>";
                    listItem.setAttribute("data-address-street", street);
                    listItem.setAttribute("data-address-postalcode", postalcode);
                    listItem.setAttribute("data-address-city", city);
                    listItem.setAttribute("data-address-department", department);
                    listItem.setAttribute("data-address-region", region);
                    listItem.setAttribute("data-address-country", "France");

                    listItem.addEventListener("mousedown", function() {
                        fillFields(listItem, "address");
                        returnList.innerHTML = "";
                    });

                    listEl.appendChild(listItem);
                });
                returnList.appendChild(listEl);
            } else {
                console.log(JSON.stringify(data));
            }
        })
        .catch(function(error) {
            console.error("Erreur lors de la récupération des adresses :", error);
        });
}

// Fonction pour récupérer des infos depuis le payload d'un JWT
function getClaimFromJWT(jwt, claimPath) {
    var payload = jwt.split('.')[1];
    while (payload.length % 4 !== 0) {
        payload += '=';
    }
    var payload = JSON.parse(atobUTF8(payload));
    var keys = claimPath.split('.');
    for (var i = 0; i < keys.length; i++) {
        payload = payload[keys[i]];
        if (payload === undefined) {
            return undefined;
        }
    }
    return payload;
}

// Fonction pour décoder une chaîne Base64 en UTF-8 sans problème de caractères
function atobUTF8(base64) {
    while (base64.length % 4 !== 0) {
        base64 += '=';
    }
    const binaryString = atob(base64.replace('-', '+').replace('_', '/'));
    const bytes = Uint8Array.from(binaryString, (m) => m.charCodeAt(0));
    return new TextDecoder().decode(bytes);
}

/**
 * Vérifie si le nombre minimum de cases à cocher requises est respecté.
 * Gère l'affichage des erreurs, de l'état de succès et la réinitialisation visuelle des inputs.
 * * @param {HTMLElement} groupElement - Le fieldset parent (avec data-min-required).
 * @returns {boolean} - true si valide, false si invalide.
 */
function isCheckboxGroupValid(groupElement) {
    // 1. Ciblage des éléments
    const checkboxes = groupElement.querySelectorAll('input[type="checkbox"]');
    const labels = groupElement.querySelectorAll('.fr-label');
    const legend = groupElement.querySelector('.fr-fieldset__legend'); // Cible la <legend> pour la couleur
    const minRequired = parseInt(groupElement.dataset.minRequired) || 0; 
    const errorContainer = document.getElementById(groupElement.id + '-messages');
    
    // Variables pour les couleurs DSFR (lisibilité)
    const DSFR_ERROR_COLOR = 'var(--text-default-error)';
    const DSFR_SUCCESS_COLOR = 'var(--text-default-success)';
    
    // Cas trivial: aucune case requise
    if (minRequired === 0) {
        groupElement.classList.remove('fr-fieldset--error', 'fr-fieldset--valid');
        if (legend) legend.style.color = '';
        if (errorContainer) {
            errorContainer.setAttribute('hidden', ''); 
            errorContainer.style.display = '';
        }
        checkboxes.forEach(input => input.removeAttribute('aria-invalid'));
        return true;
    }
    
    // 2. Comptage
    let checkedCount = 0;
    checkboxes.forEach(checkbox => {
        if (checkbox.checked) {
            checkedCount++;
        }
    });

    const isValid = checkedCount >= minRequired;

    // 3. LOGIQUE D'AFFICHAGE DE L'ÉTAT
    if (!isValid) {
        // --- CAS : INVALIDE (Rouge) ---
        
        // Classes de l'état d'erreur
        groupElement.classList.add('fr-fieldset--error'); 
        groupElement.classList.remove('fr-fieldset--valid');
        
        // Affichage du message d'erreur (Solution agressive pour outrepasser le CSS)
        if (errorContainer) {
            errorContainer.removeAttribute('hidden');
            errorContainer.style.setProperty('display', 'block', 'important'); // Force l'affichage du conteneur
            
            const messageParagraph = errorContainer.querySelector('.fr-message--error');
            if (messageParagraph) {
                messageParagraph.style.setProperty('display', 'block', 'important'); // Force l'affichage du message interne
            }
        }
        
        // Styles sur la Legend et les labels
        if (legend) legend.style.color = DSFR_ERROR_COLOR; 
        
        labels.forEach(label => {
            label.style.color = DSFR_ERROR_COLOR;
        });

        // Styles sur les inputs (pour le visuel rouge)
        checkboxes.forEach(input => {
            input.setAttribute('aria-invalid', 'true');
            input.classList.add('fr-input--error');
            // Réinitialisation des styles en ligne pour laisser le CSS rouge prendre le relais
            input.style.borderColor = ''; 
            input.style.boxShadow = '';
            input.style.backgroundColor = '';
        });

    } else {
        // --- CAS : VALIDE (Vert sur l'intitulé, Pas de liseré) ---
        
        // Classes de l'état de succès
        groupElement.classList.remove('fr-fieldset--error');
        groupElement.classList.remove('fr-fieldset--valid'); // IMPORTANT: Supprimer la classe pour enlever le liseré vert
        
        // Masquage du message d'erreur
        if (errorContainer) {
            errorContainer.setAttribute('hidden', '');
            errorContainer.style.display = ''; // Retire le style en ligne forcé
            
            const messageParagraph = errorContainer.querySelector('.fr-message--error');
            if (messageParagraph) {
                messageParagraph.style.display = '';
            }
        }
        
        // Styles sur la Legend et les labels
        if (legend) legend.style.color = DSFR_SUCCESS_COLOR; // Legend en vert
        
        labels.forEach(label => {
            label.style.color = ''; // Labels en couleur neutre
        });

        // Styles sur les inputs (réinitialisation)
        checkboxes.forEach(input => {
            input.removeAttribute('aria-invalid');
            input.classList.remove('fr-input--error');
            
            // Réinitialisation forte du style en ligne
            input.style.borderColor = '';   
            input.style.boxShadow = '';
            input.style.backgroundColor = ''; 
        });
    }

    return isValid;
}

// Validation du fichier
async function handleFileUpload(input) {
    const fileInput = document.getElementById('file-upload');
    const maxFileSize = 1 * 1024 * 1024; // Taille maximale : 1 Mo
    const validFileTypes = [
        '.txt', '.doc', '.docx', '.pdf', '.odt', '.jpeg', '.jpg', '.png', '.gif',
        '.xls', '.xlsx', '.ods', '.ppt', '.pptx'
    ];

    const allowedFormats = [
        'text/plain',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/pdf',
        'application/vnd.oasis.opendocument.text',
        'image/jpeg',
        'image/png',
        'image/gif',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'application/vnd.oasis.opendocument.spreadsheet',
        'application/vnd.ms-powerpoint',
        'application/vnd.openxmlformats-officedocument.presentationml.presentation'
    ];

    const file = input.files[0];
    const messagesGroup = document.getElementById(input.id + '-messages');

    // Nettoyer les messages précédents
    messagesGroup.innerHTML = '';
    fileInput.setCustomValidity('');

    // Si aucun fichier n'est sélectionné, rendre le champ valide
    if (!file) {
        return true; // Valider sans afficher de message
    }

    // Validation du type de fichier
    const fileType = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
    if (!validFileTypes.includes(fileType) || !allowedFormats.includes(file.type)) {
        const errorMsg = document.createElement('p');
        errorMsg.className = 'fr-message fr-message--error';
        errorMsg.textContent = "Format de fichier non pris en charge. Formats acceptés : " + validFileTypes.join(', ');
        messagesGroup.appendChild(errorMsg);
        fileInput.setCustomValidity("Format de fichier non pris en charge. Formats acceptés : " + validFileTypes.join(', '));
        return false; // Ne pas afficher le pop-up
    }

    // Validation de la taille du fichier
    if (file.size > maxFileSize) {
        const errorMsg = document.createElement('p');
        errorMsg.className = 'fr-message fr-message--error';
        errorMsg.textContent = "Le fichier dépasse la taille maximale autorisée de 1 Mo.";
        messagesGroup.appendChild(errorMsg);
        fileInput.setCustomValidity("Le fichier dépasse la taille maximale autorisée de 1 Mo.");
        return false; // Ne pas afficher le pop-up
    }

    // Créer un objet FormData pour envoyer le fichier à l'API
    var formData = new FormData();
    formData.append('file1', file); // 'file1' est le nom du champ utilisé dans l'API

    // Appel à l'API avec Fetch
    return fetch('https://av-scanner.actilis.net/api/v2/scan', {
            method: 'POST',
            body: formData // Envoie le fichier en multipart/form-data
        })
        .then(response => {
            if (response.ok) {
                return response.json(); // Convertit la réponse en JSON
            } else {
                throw new Error('Erreur lors de l\'envoi du fichier : ' + response.status);
            }
        })
        .then(data => {
            // Vérifier le retour de l'API
            const apiStatus = data.status === "OK" ? "OK" : "BAD"; // Déterminer la valeur pour le champ API

            // Si tout est valide, stocker les informations du fichier
            // Encoder le fichier en base64 avec le statut de l'API
            return encodeFileToBase64(file).then(encodedFile => {
                // Créer un nouvel objet avec le statut de l'API
                const fileDataWithApiStatus = {
                    api: apiStatus,
                    name: file.name,
                    size: file.size,
                    type: file.type,
                    lastModified: file.lastModified,
                    base64: encodedFile // Conserve le contenu encodé en base64
                };

                // Convertir l'objet en chaîne JSON et encoder en base64
                const jsonString = JSON.stringify(fileDataWithApiStatus);
                document.getElementById('file-content-base64').value = btoa(jsonString); // Encoder en base64

                return true;
            });
        })
        .catch(error => {
            console.error('Erreur:', error);
            return false; // En cas d'erreur, retourner false sans pop-up
        });
}

// Validation du siret avec appel api mulesoft
async function VerifSiretApi(input, siret) {
    if (input.dataset.toggle === "disabled") {
        input.setCustomValidity('');
        return true;
    }

    const messagesGroup = document.getElementById(input.id + '-messages');

    // Nettoyer les messages précédents
    messagesGroup.innerHTML = '';
    input.setCustomValidity('');

    // Ajouter l'effet de chargement
    input.classList.add('input-loading');
    input.disabled = true;

    const allButtons = document.querySelectorAll('button, input[type="button"], input[type="submit"]');
    allButtons.forEach(button => button.disabled = true);

    const loadingMessage = document.createElement('p');
    loadingMessage.className = 'fr-message fr-message--info';
    loadingMessage.textContent = "Recherche en cours, la recherche peut prendre jusqu'à 10 secondes ...";
    messagesGroup.appendChild(loadingMessage);

    try {
        const url = 'https://cloud.contact.ademe.fr/TestAPISiretMulesoftJSON?siret=' + siret;
        const timeout = new Promise((_, reject) => {
            setTimeout(() => reject('Le délai d\'attente a été dépassé !'), 10000);
        });

        const result = await Promise.race([
            fetch(url).then(response => {
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                return response.json();
            }),
            timeout
        ]);

        // Retirer le message "Recherche en cours"
        messagesGroup.innerHTML = '';
        input.disabled = false;
        input.classList.remove('input-loading'); // Retirer l'icône de chargement
        allButtons.forEach(button => button.disabled = false);

        return true;
    } catch (error) {
        if (error === 'Le délai d\'attente a été dépassé !') {
            messagesGroup.innerHTML = '';
            const errorMsg = document.createElement('p');
            errorMsg.className = 'fr-message fr-message--error';
            errorMsg.textContent = "Numéro de siret inconnu. Merci de renseigner un siret valide";
            messagesGroup.appendChild(errorMsg);
            input.setCustomValidity("Numéro de siret inconnu. Merci de renseigner un siret valide");
        } else {
            console.error('Erreur lors de l’appel à la ressource JSON :', error);
        }

        // Retirer le message "Recherche en cours"
        input.disabled = false;
        input.classList.remove('input-loading'); // Retirer l'icône de chargement
        allButtons.forEach(button => button.disabled = false);

        return false;
    }
}

// Actions sur selection dans les champs siret
document.querySelectorAll('input[name="siret"]').forEach(input => {
    input.addEventListener('input', async event => {
        const inputElement = event.target;
        const value = event.target.value.replace(/\s+/g, '');

        if (value.length === 0) {
            console.log('Champ vide, aucune action.');
            consoole.log(!event.target.required);
            if (!event.target.required) {
                event.target.setCustomValidity('');
                const messagesGroup = document.getElementById(input.id + '-messages');
                const defaultMessages = `
     <p class="fr-message fr-message--info">Vous ne connaissez pas le N° SIRET de votre organisme ?</p>
     <p class="fr-message ademe-message--link">Rendez-vous sur le site <a title="Annuaire Entreprises Data Gouv" href="https://annuaire-entreprises.data.gouv.fr/" target="_blank" rel="noopener external">annuaire-entreprises.data.gouv.fr</a> pour le trouver facilement.</p>
    `;
                messagesGroup.innerHTML = defaultMessages;
            } else {
                event.target.setCustomValidity('champ invalide');
                const messagesGroup = document.getElementById(input.id + '-messages');
                const defaultMessages = `
     <p class="fr-message fr-message--info">Vous ne connaissez pas le N° SIRET de votre organisme ?</p>
     <p class="fr-message ademe-message--link">Rendez-vous sur le site <a title="Annuaire Entreprises Data Gouv" href="https://annuaire-entreprises.data.gouv.fr/" target="_blank" rel="noopener external">annuaire-entreprises.data.gouv.fr</a> pour le trouver facilement.</p>
     <p class="fr-message fr-message--error">Veuillez renseigner le numéro SIRET de votre structure au format 123 456 789 00010.</p>
    `;
                messagesGroup.innerHTML = defaultMessages;
            }

            return;
        }
        console.log(formValide);
        if (value.length === 14 && formValide == true) {
            try {
                const data = await VerifSiretApi(inputElement, value);
            } catch (error) {
                console.error('Erreur lors du traitement du SIRET :', error);
            }
        } else {
            const messagesGroup = document.getElementById(input.id + '-messages');
            const defaultMessages = `
    <p class="fr-message fr-message--info">Vous ne connaissez pas le N° SIRET de votre organisme ?</p>
    <p class="fr-message ademe-message--link">Rendez-vous sur le site <a title="Annuaire Entreprises Data Gouv" href="https://annuaire-entreprises.data.gouv.fr/" target="_blank" rel="noopener external">annuaire-entreprises.data.gouv.fr</a> pour le trouver facilement.</p>
    <p class="fr-message fr-message--error">Veuillez renseigner le numéro SIRET de votre structure au format 123 456 789 00010.</p>
   `;
            messagesGroup.innerHTML = defaultMessages;

            return;
        }
    });
});

// Actions après le chargement du contenu de la page
document.addEventListener('DOMContentLoaded', function() {

    // Gestion du groupe de checkbox du formulaire filiere rep
    const formEl = document.getElementById('filiererep-group'); 
    const filiereGroup = document.getElementById('filiererep-group');

    if (filiereGroup && formEl) {
        const checkboxes = filiereGroup.querySelectorAll('input[type="checkbox"]');

        checkboxes.forEach(checkbox => {
            checkbox.addEventListener('change', function() {
                // Déclenche la validation visuelle seulement si le mode d'erreur est actif
                validateFiliereGroup(formEl); 
            });
        });
    }

    // Gestion d'affichage des header/footer lors du scroll pour chaque modale
    const modalBodies = document.querySelectorAll(".fr-modal__body");
    modalBodies.forEach((modalBody) => {
        if (modalBody.scrollHeight > modalBody.clientHeight) {
            const handleModalScroll = () => {
                if (modalBody.scrollTop > 0) {
                    modalBody.classList.add("fr-scroll-divider-top");
                } else {
                    modalBody.classList.remove("fr-scroll-divider-top");
                }
                if (modalBody.scrollTop + modalBody.clientHeight < modalBody.scrollHeight) {
                    modalBody.classList.add("fr-scroll-divider-bottom");
                } else {
                    modalBody.classList.remove("fr-scroll-divider-bottom");
                }
            };
            modalBody.addEventListener("scroll", handleModalScroll);
            handleModalScroll();
        }
    });

    // Soumission d'un formulaire
    const forms = document.querySelectorAll('form');
    forms.forEach(function(form) {
        // AFfichage forcé des messages principaux (fix CSS)
        var mainFormMessages = document.getElementById(form.id + "-fieldset-messages")
        if (mainFormMessages) {
            mainFormMessages.classList.add('fr-messages--main');
        }

        // Détection du submit button désactivé par défaut
        if (form.querySelector('button[type="submit"]') && form.querySelector('button[type="submit"]').disabled == true) {
            form.querySelector('button[type="submit"]').classList.add('ademe-submit-to-enable');
        }

        // Activation du submit button si tous les champs requis sont remplis
        form.querySelectorAll(':required').forEach(function(input) {
            input.addEventListener('input', function() {
                if (form.querySelector('#li-antibot')) {
                    if (!form.querySelector('#li-antibot-iframe') && isFormComplete(form) && form.querySelector('button[type="submit"]').getAttribute("data-fr-next-step") != 0) {
                        form.querySelector('button[type="submit"]').disabled = true;
                        captchaLoadOnce();
                    } else if (form.dataset.captcha == "verified") {
                        enableSubmitButton(form, isFormComplete(form));
                    }
                } else {
                    enableSubmitButton(form, isFormComplete(form));
                }
                // Réinitialisation de la validité de l'input si erreur de validation serveur
                if (input.classList.contains("server-validation")) {
                    input.setCustomValidity("");
                    form.classList.remove('server-validation');
                }
            });
        });

        // Traitement des données du formulaire page externe
        form.addEventListener('submit', async function(event) {
            event.preventDefault(); // Empêche le comportement de soumission du formulaire par défaut

            // Confirmation que le form a été validé
            formValide = true;

            // Validation de tous les fichiers avant la soumission
            let fileValid = true;
            form.querySelectorAll('input[type="file"]').forEach(input => {
                Array.from(input.files).forEach(file => {
                    if (!handleFileUpload(file)) {
                        fileValid = false; // Met à jour si un fichier n'est pas valide
                    }
                });
            });

            // Validation des sirets avant la soumission si le siret est a 14 caractères  
            let siretValid = true;
            // On utilise un tableau de promesses pour attendre toutes les validations
            const promises = Array.from(form.querySelectorAll('input[name="siret"]')).map(async (input) => {
                if (input.value.replace(/\s+/g, '').length == 14) {
                    const siretSansEspace = input.value.replace(/\s+/g, '');

                    try {
                        const isValid = await VerifSiretApi(input, siretSansEspace);
                        if (!isValid) {
                            siretValid = false; // Si un Siret est invalide, on met à jour siretValid
                        } else {}
                    } catch (error) {
                        console.error("Erreur lors de la validation du SIRET : ", error);
                        siretValid = false;
                    }
                }
            });
            // On attend que toutes les promesses des sirets soient résolues
            await Promise.all(promises);

            // Validation du formulaire
            if (!form.checkValidity() || !fileValid || !siretValid) {
                event.stopPropagation(); // Empêche l'envoi si un champ est invalide
                form.classList.add('needs-validation'); // Affiche les messages de validation
            } else {
                mainFormMessages.innerHTML = "";
                var submitter = form.querySelector('button[type="submit"]');
                submitter.disabled = true;
                form.classList.remove('needs-validation');
                var formData = new FormData(form, submitter);
                fetch(form.action, {
                        method: form.method,
                        body: formData
                    })
                    .then(function(response) {
                      if (response.ok) {
                        return response.json();
                      } else {
                        // On affiche le contenu brut renvoyé par le serveur avant de throw
                        return response.text().then(errorText => {
                          console.error("Erreur du serveur (non-2xx):", response.status, errorText);
                          throw new Error("Erreur serveur : " + response.status);
                        });
                      }
                    })

                    .then(function(data) {
                        if (data.success) {
                            if (data.type == "redirect") {
                                // Redirection après enregistrement des données
                                window.location.href = data.msg;
                            } else if (typeof customFormSuccess == 'function') {
                                // Action personnalisée à définir dans une fonction customFormSuccess()
                                customFormSuccess(form, data);
                            } else {
                                formAlert(form, "Votre demande a bien été prise en compte.", "Merci et à bientôt.", "success");
                            }
                        } else if (typeof customFormError == 'function') {
                            // Action personnalisée à définir dans une fonction customFormError()
                            customFormError(form, data);
                        } else if (data.type == "create" || data.type == "update" || data.type == "permission" || data.type == "server") {
                            // Erreur d'enregistrement des données
                            formAlert(form);
                            if (data.type != "permission" && data.type != "server") {
                                submitter.disabled = false;
                            }
                        } else {
                            // Champs invalides côté serveur
                            // Affiche le message d'erreur sous le fieldset
                            var errorMsg = document.createElement("p");
                            errorMsg.className = "fr-message fr-message--error";
                            errorMsg.textContent = data.msg;
                            document.getElementById(form.id + "-fieldset-messages").appendChild(errorMsg);
                            // Affiche le champ concerné en rouge
                            form.classList.add('needs-validation');
                            var inputField = form.querySelector('[name="' + data.type + '"]');
                            if (inputField) {
                                inputField.required = true;
                                inputField.setCustomValidity(data.msg);
                                inputField.classList.add('server-validation');
                                if (inputField.closest(".fr-step")) {
                                    updateStepper(form.closest(".fr-container").querySelector(".fr-stepper"), parseInt(inputField.closest(".fr-step").getAttribute("data-fr-step")));
                                }
                            } else {
                                console.log("le champ '" + data.type + "' est introuvable.");
                            }
                            submitter.disabled = false;
                        }
                    })
                    .catch(function(error) {
                        console.error(error);
                        if (typeof customFormError == 'function') {
                            // Action personnalisée à définir dans une fonction customFormError()
                            customFormError(form, error);
                        } else {
                            formAlert(form);
                        }
                    });
            }
        });
    });

    // Gestion des éléments checkbox, radio et options avec data-toggle-*
    var toggleSelectors = 'input[type="text"][data-toggle-show], input[type="text"][data-toggle-hide], input[type="text"][data-toggle-enable], input[type="text"][data-toggle-disable], input[type="text"][data-toggle-require], input[type="text"][data-toggle-option], input[type="text"][data-toggle-active], input[type="text"][data-toggle-readonly], input[type="text"][data-toggle-default], input[type="text"][data-toggle-linked], input[type="checkbox"][data-toggle-show], input[type="checkbox"][data-toggle-hide], input[type="checkbox"][data-toggle-enable], input[type="checkbox"][data-toggle-disable], input[type="checkbox"][data-toggle-require], input[type="checkbox"][data-toggle-option], input[type="checkbox"][data-toggle-active], input[type="checkbox"][data-toggle-readonly], input[type="checkbox"][data-toggle-default], input[type="checkbox"][data-toggle-linked], input[type="radio"][data-toggle-show], input[type="radio"][data-toggle-hide], input[type="radio"][data-toggle-enable], input[type="radio"][data-toggle-disable], input[type="radio"][data-toggle-require], input[type="radio"][data-toggle-option], input[type="radio"][data-toggle-active], input[type="radio"][data-toggle-readonly], select[data-toggle-show], select[data-toggle-hide], select[data-toggle-enable], select[data-toggle-disable], select[data-toggle-require], select[data-toggle-option], select[data-toggle-active], select[data-toggle-readonly], option[data-toggle-show], option[data-toggle-hide], option[data-toggle-enable], option[data-toggle-disable], option[data-toggle-require], option[data-toggle-option], option[data-toggle-active], option[data-toggle-readonly]';
    document.querySelectorAll(toggleSelectors).forEach(function(element) {
        // Appeler handleToggle pour l'état initial uniquement si il n'y a pas l'attribut data-toggle-init="false"
        if (element.getAttribute('data-toggle-init') !== 'false') {
            handleToggle(element);
        }
        // Ajouter un écouteur d'événements
        if (element.tagName == 'OPTION') {
            if (element.closest('select')) {
                element.closest('select').addEventListener('change', function() {
                    handleToggle(element);
                });
            }
        } else {
            element.addEventListener('change', function() {
                handleToggle(element);
            });
        }
    });
    // Désactivation d'une checkbox avec attribut readonly
    document.querySelectorAll('input[type="checkbox"]').forEach(function(checkbox) {
        ['click', 'change'].forEach(function(eventType) {
            checkbox.addEventListener(eventType, function(event) {
                if (checkbox.readOnly) {
                    event.preventDefault();
                }
            });
        });
    });

    // Gestion du composant "Indicateur d'étapes"
    var steppers = document.querySelectorAll('.fr-stepper');
    steppers.forEach(function(stepper) {
        var steps = stepper.parentElement.querySelectorAll('.fr-step');
        var totalSteps = steps.length;
        // Mise à jour de l'attribut 'data-fr-steps' avec la valeur de N
        if (stepper.querySelector('.fr-stepper__steps') && totalSteps > 0) {
            stepper.querySelector('.fr-stepper__steps').setAttribute('data-fr-current-step', 1);
            stepper.querySelector('.fr-stepper__steps').setAttribute('data-fr-steps', totalSteps);
        }
        // Mise à jour de l'attribut 'data-fr-step' de chaque step
        steps.forEach(function(step, index) {
            step.setAttribute('data-fr-step', index + 1);
        });
        // Appel de la fonction updateStepper au démarrage de la page
        updateStepper(stepper);
        // Appel de la fonction updateStepper au clic des boutons
        stepper.parentElement.querySelectorAll('button[type="button"][data-fr-next-step]').forEach(function(stepBtn) {
            stepBtn.addEventListener('click', async function() {
                var nextStep = parseInt(stepBtn.getAttribute('data-fr-next-step'));
                var currentStep = parseInt(stepper.querySelector('.fr-stepper__steps').getAttribute('data-fr-current-step'));
                if (nextStep != 0) {
                    var form = stepper.parentElement.querySelector('form');
                    if (form != null) {
                        // Validation des sirets avant la soumission si le siret est a 14 caractères  
                        let siretValidEtape = true;
                        // On utilise un tableau de promesses pour attendre toutes les validations
                        const promises = Array.from(form.querySelectorAll('input[name="siret"]')).map(async (input) => {
                            if (input.value.replace(/\s+/g, '').length == 14) {
                                // Confirmation que le form a été validé
                                formValide = true;
                                const siretSansEspace = input.value.replace(/\s+/g, '');

                                try {
                                    const isValid = await VerifSiretApi(input, siretSansEspace);
                                    if (!isValid) {
                                        siretValidEtape = false; // Si un Siret est invalide, on met à jour siretValid
                                    } else {}
                                } catch (error) {
                                    console.error("Erreur lors de la validation du SIRET : ", error);
                                    siretValidEtape = false;
                                }
                            }
                        });
                        // On attend que toutes les promesses des sirets soient résolues
                        await Promise.all(promises);
                    }
                    if (nextStep > currentStep && form && !form.checkValidity()) {
                        form.classList.add('needs-validation');
                    } else {
                        updateStepper(stepper, nextStep);
                        if (form) {
                            form.classList.remove('needs-validation');
                        }
                    }
                }
            });
        });
    });

    // Detection et gestion des list d'adresse avec autocompletion via API Adresse Data Gouv
    document.querySelectorAll('[data-address-autocomplete]').forEach(function(element) {
        var autocompleteInput = document.getElementById(element.getAttribute('data-address-autocomplete'));
        var countryInput = document.getElementById('country') || document.querySelector('select[name="country"]');
        var timeout = null;
        var selectedIndex = -1;
        if (autocompleteInput) {
            // Détection du remplissage du champ pour déclenchement de l'API Adresse Data Gouv
            autocompleteInput.addEventListener("input", function() {
                clearTimeout(timeout);
                element.innerHTML = "";
                selectedIndex = -1;
                if (autocompleteInput.value.length >= 5) {
                    timeout = setTimeout(function() {
                        var countryValue = countryInput ? countryInput.value : "";
                        if (countryValue == "" || countryValue.toLowerCase() == "france") {
                            fetchAPIAddressDataGouv(autocompleteInput.value, element);
                        }
                    }, 500);
                }
            });
            // Selection des options avec les touches Haut/Bas et validation avec Entrer
            autocompleteInput.addEventListener("keydown", function(e) {
                var listEl = element.querySelector(".ademe-address-list");
                if (listEl) {
                    var listItems = listEl.querySelectorAll(".ademe-address-item");
                    if (listItems.length > 0) {
                        if (e.key == "ArrowDown") {
                            e.preventDefault();
                            selectedIndex = Math.min(selectedIndex + 1, listItems.length - 1);
                            listItems.forEach(item => item.classList.remove('focused'));
                            listItems[selectedIndex].classList.add('focused');
                        } else if (e.key == "ArrowUp") {
                            e.preventDefault();
                            selectedIndex = Math.max(selectedIndex - 1, 0);
                            listItems.forEach(item => item.classList.remove('focused'));
                            listItems[selectedIndex].classList.add('focused');
                        } else if (e.key == "Enter") {
                            e.preventDefault();
                            fillFields(listItems[selectedIndex], "address");
                            element.innerHTML = "";
                        }
                    }
                }
            });
        }
    });

    // Affichage des départements associé uniquement à la région source du fourmulaire dans le select/option
    const regionSelect = document.querySelector('[data-select-region]');
    if (regionSelect) {
        const regionSelectValue = regionSelect.getAttribute('data-select-region');
        const departementOptions = regionSelect.querySelectorAll('[data-option-region]');
        if (regionSelectValue && regionSelectValue != '') {
            departementOptions.forEach(option => {
                var departementOptionValue = option.getAttribute('data-option-region');
                if (departementOptionValue != regionSelectValue) {
                    option.remove();
                }
            });
        }
    }

});

document.addEventListener('DOMContentLoaded', function() {
    const formEl = document.getElementById('FormulaireFiliereREP'); 
    
    if (formEl) {
        formEl.addEventListener('submit', function(event) {
            // 1. Désactiver la soumission native pour la validation JS
            // Note: Si vous utilisez déjà une autre fonction de soumission/validation, intégrez-y cette logique.
            event.preventDefault(); 
            
            // 2. Activer le mode d'affichage des erreurs
            validationModeActive = true; 
            
            // 3. Effectuer la validation complète
            if (isFormComplete(formEl)) {
                // Si tout est valide, vous pouvez soumettre réellement le formulaire
                // formEl.submit(); 
            } else {
                // Si invalide, la classe d'erreur est appliquée par isCheckboxGroupValid
                // Nous allons forcer l'affichage de l'erreur pour tous les groupes au submit
                validateFiliereGroup(formEl); 
            }
        });
    }
});

/**
 * Valide le groupe de cases à cocher si le formulaire est en mode d'affichage d'erreur.
 * @param {HTMLElement} formEl - L'élément formulaire.
 */
function validateFiliereGroup(formEl) {
    const groupElement = document.getElementById('filiererep-group');

    // On valide seulement si le mode d'affichage d'erreur est actif
    if (groupElement && validationModeActive) {
        // isCheckboxGroupValid va appliquer/retirer les classes d'erreur
        isCheckboxGroupValid(groupElement); 
        
        // Mettre à jour l'état du bouton de soumission
        enableSubmitButton(formEl, isFormComplete(formEl));
    }
}